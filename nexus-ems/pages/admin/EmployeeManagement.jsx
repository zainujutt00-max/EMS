import React, { useState, useEffect } from 'react';
import { db, backend } from '../../services/mockData';
import { Role } from '../../types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import { Plus, Edit2, Trash2, Download, Upload, Search, List as ListIcon, Mail, Eye, LayoutGrid } from 'lucide-react';
import { downloadCSV } from '../../utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { containerVariants, itemVariants } from '../../utils/animations';

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [statusAlert, setStatusAlert] = useState(null); // { type: 'success'|'warning'|'error', message }
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Try to load from backend first
      const employees = await backend.getEmployees();

      // Also load any local users that aren't yet on the backend (offline/sync fallbacks)
      const localAll = db.users.getAll().filter(u => u && u.role !== Role.ADMIN);
      const backendEmails = employees.map(e => (e.email || '').toLowerCase());
      const missingLocals = localAll.filter(l => !backendEmails.includes((l.email || '').toLowerCase()));

      // Merge backend employees with local-only employees (local ones appended)
      const merged = employees.concat(missingLocals);

      // De-duplicate by email so edits don't show duplicate rows
      const byEmail = new Map();
      merged.forEach((emp) => {
        if (!emp || !emp.email) return;
        const key = emp.email.toLowerCase();
        const existing = byEmail.get(key);

        // Prefer server-backed records (Mongo ObjectId) over purely local ones
        const isServerId = (id) => typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);
        if (!existing) {
          byEmail.set(key, emp);
        } else {
          const existingIsServer = isServerId(existing._id);
          const currentIsServer = isServerId(emp._id);
          if (!existingIsServer && currentIsServer) {
            byEmail.set(key, emp);
          }
        }
      });
      const deduped = byEmail.size ? Array.from(byEmail.values()) : merged;

      // Filter and ensure all employees have required fields
      const validEmployees = deduped
        .filter((u) => u && u.role !== Role.ADMIN)
        .map(emp => ({
          ...emp,
          firstName: emp.firstName || emp.name?.split(' ')[0] || '',
          lastName: emp.lastName || emp.name?.split(' ').slice(1).join(' ') || '',
          email: emp.email || '',
          role: emp.role || Role.EMPLOYEE
        }));
      setEmployees(validEmployees);
    } catch (err) {
      // Fallback to local storage
      const localEmployees = db.users.getAll()
        .filter((u) => u && u.role !== Role.ADMIN)
        .map(emp => ({
          ...emp,
          firstName: emp.firstName || emp.name?.split(' ')[0] || '',
          lastName: emp.lastName || emp.name?.split(' ').slice(1).join(' ') || '',
          email: emp.email || '',
          role: emp.role || Role.EMPLOYEE
        }));
      setEmployees(localEmployees);
    }
    setDepartments(db.departments.getAll());
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.firstName || !formData.lastName || !formData.email) {
      alert('Please fill in all required fields (First Name, Last Name, Email)');
      return;
    }
    
    // Validate required fields for new employees
    if (!formData._id && !formData.password) {
      alert('Password is required for new employees');
      return;
    }
    
    const employeeData = {
      firstName: formData.firstName,
      lastName: formData.lastName || '',
      email: formData.email,
      password: formData.password || (formData._id ? undefined : 'password'),
      role: formData.role || Role.EMPLOYEE,
      designation: formData.designation || '',
      departmentId: formData.departmentId || '',
      salary: Number(formData.salary) || 0,
      dateOfJoining: formData.dateOfJoining || new Date().toISOString().split('T')[0],
      dob: formData.dob || '',
      gender: formData.gender || '',
      maritalStatus: formData.maritalStatus || '',
      avatar: formData.avatar || ''
    };

    // Only treat as "server update" if the id looks like a Mongo ObjectId.
    // If the user typed a custom Employee ID like "EMP001", we should CREATE on server instead of attempting a PUT.
    const isServerId = (id) => typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);

    try {
      if (formData._id && isServerId(formData._id)) {
        // Update existing server employee
        try {
          // Try backend update first
          console.log('[EmployeeManagement] calling backend.updateEmployee', formData._id, employeeData);
          await backend.updateEmployee(formData._id, employeeData);
          console.log('[EmployeeManagement] backend.updateEmployee completed');
          setStatusAlert({ type: 'success', message: 'Employee updated on server.' });
          setTimeout(() => setStatusAlert(null), 4000);
        } catch (err) {
          console.warn('[EmployeeManagement] backend.updateEmployee failed', err);
          // Fallback to local storage if backend fails
          const updatedUser = {
            ...formData,
            ...employeeData,
            _id: formData._id
          };
          db.users.save(updatedUser);

          // Provide clearer feedback based on the error
          let message = 'Update applied locally. Server update failed — changes are stored locally.';

          if (err && err.status === 401) {
            message = 'Server update failed: Unauthorized. Please log in as an admin and try again.';
          } else if (err && (err.message === 'Failed to fetch' || err.message?.toLowerCase?.().includes('network'))) {
            message = 'Network error: cannot reach server. Changes saved locally and will sync when server is available.';
          } else if (err && err.message) {
            // Generic server error message (preserves server-provided info when available)
            message = `Server update failed: ${err.message || 'Please try again later.'}`;
          }

          setStatusAlert({ type: 'warning', message });
          setTimeout(() => setStatusAlert(null), 6000);
        }
      } else {
        // Create new employee (or local-only employee id) - try backend first
        try {
          const newEmployee = await backend.createEmployee(employeeData);
          // Persist server-created record locally using the server id (avoid keeping a custom/local id like "EMP001")
          const serverId = newEmployee?._id || newEmployee?.id;
          db.users.save({ ...employeeData, ...newEmployee, _id: serverId || Date.now().toString() });
          setStatusAlert({ type: 'success', message: 'Employee created on server.' });
          setTimeout(() => setStatusAlert(null), 4000);
        } catch (err) {
          // Fallback to local storage if backend fails
          const newUser = {
            ...employeeData,
            _id: Date.now().toString()
          };
          db.users.save(newUser);
          // Notify user that save happened locally (offline fallback)
          setStatusAlert({ type: 'warning', message: 'Saved locally. Server did not accept the create request — the new employee is stored locally.' });
          setTimeout(() => setStatusAlert(null), 6000);
        }
      }
      
      setIsModalOpen(false);
      await loadData();
      setFormData({});
    } catch (error) {
      console.error('Error saving employee:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error saving employee. Please try again.';
      alert(errorMessage);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        // Try backend delete first
        try {
          await backend.deleteEmployee(id);
        } catch (err) {
          // Fallback to local storage if backend fails
          console.warn('Backend delete failed, using local storage:', err);
        }
        // Always update local storage for consistency
        db.users.delete(id);
        setEmployees(prev => prev.filter(emp => emp._id !== id));
        setTimeout(loadData, 100);
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Error deleting employee. Please try again.');
      }
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData({ ...formData, avatar: undefined });
  };

  const filteredEmployees = employees.filter(e => {
    if (!e) return false;
    const firstName = (e.firstName || '').toLowerCase();
    const lastName = (e.lastName || '').toLowerCase();
    const email = (e.email || '').toLowerCase();
    const searchTerm = search.toLowerCase();
    return firstName.includes(searchTerm) || 
           lastName.includes(searchTerm) ||
           email.includes(searchTerm);
  });

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Team Members</h1>
          <p className="text-slate-500 mt-1">Manage employee profiles, roles, and access permissions.</p>
        </div>
        {statusAlert && (
          <div className={`mt-3 w-full md:w-auto px-4 py-2 rounded-lg text-sm font-medium ${statusAlert.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : statusAlert.type === 'warning' ? 'bg-yellow-50 text-yellow-800 border border-yellow-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
            {statusAlert.message}
            <button className="ml-3 text-xs underline" onClick={() => setStatusAlert(null)}>Dismiss</button>
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
          {/* Search Bar */}
          <div className="relative group flex-grow sm:flex-grow-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={18} />
            <input 
              placeholder="Search employees..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all shadow-sm outline-none"
            />
          </div>

          {/* View Toggle */}
          <div className="flex bg-white rounded-xl p-1 border border-slate-200 shadow-sm">
            <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} type="button">
              <ListIcon size={18} />
            </button>
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} type="button">
              <LayoutGrid size={18} />
            </button>
          </div>

          <div className="h-full w-px bg-slate-200 mx-1 hidden sm:block"></div>

          <Button variant="outline" onClick={() => downloadCSV(employees, 'employees')} className="hidden sm:flex">
            <Download size={18} />
          </Button>
          <Button onClick={() => { setFormData({}); setIsModalOpen(true); }} className="shadow-lg shadow-primary-500/20">
            <Plus size={18} className="mr-2" /> Add Member
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <AnimatePresence mode="wait">
        {viewMode === 'list' ? (
          <motion.div 
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Position</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <motion.tbody 
                  className="divide-y divide-slate-100 bg-white"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {filteredEmployees.map((emp) => {
                    const dept = departments.find(d => d._id === emp.departmentId);
                    return (
                      <motion.tr 
                        key={emp._id}
                        variants={itemVariants}
                        className="hover:bg-slate-50/60 transition-colors group"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                           <div className="flex items-center gap-4">
                              <div className="h-10 w-10 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center ring-2 ring-white shadow-sm text-slate-500 font-bold text-sm">
                                  {emp.avatar ? (
                                      <img src={emp.avatar} alt="avatar" className="h-full w-full object-cover" />
                                  ) : (
                                      <span>{emp.firstName[0]}{emp.lastName[0]}</span>
                                  )}
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-slate-900">{emp.firstName} {emp.lastName}</div>
                                <div className="text-xs text-slate-400 font-mono">{emp._id}</div>
                              </div>
                           </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2 text-sm text-slate-600 mb-1">
                              <Mail size={14} className="text-slate-400" /> {emp.email}
                            </div>
                            <div className="text-xs text-slate-400 pl-6">Joined: {emp.dateOfJoining}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                           <div className="flex flex-col">
                              <span className="text-sm font-medium text-slate-700">{emp.designation || 'Employee'}</span>
                              <span className="text-xs text-slate-500">{dept?.name || 'Unassigned'}</span>
                           </div>
                        </td>
                         <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                            Active
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={(e) => { e.stopPropagation(); navigate(`/admin/employees/${emp._id}`); }}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="View Profile"
                              type="button"
                            >
                              <Eye size={16} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); setFormData(emp); setIsModalOpen(true); }}
                              className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                              title="Edit"
                              type="button"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={(e) => handleDelete(e, emp._id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                              type="button"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filteredEmployees.map((emp) => {
               const dept = departments.find(d => d._id === emp.departmentId);
               return (
                  <motion.div 
                    key={emp._id}
                    variants={itemVariants}
                    whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)" }}
                    className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm transition-all duration-300 relative overflow-hidden"
                  >
                     <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-400 to-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                     
                     <div className="flex justify-between items-start mb-4">
                        <div className="h-14 w-14 rounded-xl bg-slate-100 overflow-hidden ring-4 ring-slate-50 flex items-center justify-center text-xl font-bold text-slate-400">
                          {emp.avatar ? (
                            <img src={emp.avatar} alt="Avatar" className="h-full w-full object-cover" />
                          ) : (
                            <span>{emp.firstName[0]}</span>
                          )}
                        </div>
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase border ${
                          emp.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-slate-50 text-slate-600 border-slate-100'
                        }`}>
                          {emp.role}
                        </span>
                     </div>

                     <div className="mb-4">
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-700 transition-colors cursor-pointer" onClick={() => navigate(`/admin/employees/${emp._id}`)}>
                          {emp.firstName} {emp.lastName}
                        </h3>
                        <p className="text-sm text-slate-500 font-medium">{emp.designation || 'Employee'}</p>
                        <p className="text-xs text-slate-400 mt-1">{dept?.name || 'No Dept'}</p>
                     </div>

                     <div className="space-y-2 mb-6">
                        <div className="flex items-center text-sm text-slate-500 bg-slate-50 p-2 rounded-lg">
                           <Mail size={14} className="mr-2 text-slate-400" /> 
                           <span className="truncate">{emp.email}</span>
                        </div>
                     </div>

                     <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                        <button 
                          onClick={(e) => { e.stopPropagation(); navigate(`/admin/employees/${emp._id}`); }}
                          className="flex-1 flex items-center justify-center py-2 text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          type="button"
                        >
                          <Eye size={16} className="mr-2" /> View
                        </button>
                        <div className="w-px h-4 bg-slate-200"></div>
                        <button 
                           onClick={(e) => { e.stopPropagation(); setFormData(emp); setIsModalOpen(true); }}
                           className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                           type="button"
                        >
                           <Edit2 size={16} />
                        </button>
                        <button 
                           onClick={(e) => handleDelete(e, emp._id)}
                           className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                           type="button"
                        >
                           <Trash2 size={16} />
                        </button>
                     </div>
                  </motion.div>
               );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={formData._id ? "Edit Employee" : "Add New Employee"}>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Input label="First Name" required value={formData.firstName || ''} onChange={e => setFormData({...formData, firstName: e.target.value})} />
             <Input label="Last Name" required value={formData.lastName || ''} onChange={e => setFormData({...formData, lastName: e.target.value})} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input label="Email" type="email" required value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
            <Input 
              label="Employee ID" 
              value={formData._id || ''} 
              onChange={e => setFormData({...formData, _id: e.target.value})} 
              disabled={!!formData._id}
              placeholder={formData._id ? "Auto-generated" : "Auto-generated on save"}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input label="Date of Birth" type="date" value={formData.dob || ''} onChange={e => setFormData({...formData, dob: e.target.value})} />
            
            <Select 
                label="Gender"
                placeholder="Select Gender"
                value={formData.gender || ''}
                onChange={e => setFormData({...formData, gender: e.target.value})}
                options={[
                    { value: 'Male', label: 'Male' },
                    { value: 'Female', label: 'Female' },
                    { value: 'Other', label: 'Other' }
                ]}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Select 
                label="Marital Status"
                placeholder="Select Status"
                value={formData.maritalStatus || ''}
                onChange={e => setFormData({...formData, maritalStatus: e.target.value})}
                options={[
                    { value: 'Single', label: 'Single' },
                    { value: 'Married', label: 'Married' }
                ]}
            />
             <Input label="Designation" value={formData.designation || ''} onChange={e => setFormData({...formData, designation: e.target.value})} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Select 
                label="Department"
                placeholder="Select Department"
                value={formData.departmentId || ''}
                onChange={e => setFormData({...formData, departmentId: e.target.value})}
                options={departments.map(d => ({ value: d._id, label: d.name }))}
            />
             <Input label="Salary" type="number" value={formData.salary || ''} onChange={e => setFormData({...formData, salary: Number(e.target.value)})} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Input label="Password" type="password" required={!formData._id} value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} placeholder={formData._id ? "Leave blank to keep current" : "Enter password"} />
             <Select 
                label="Role"
                placeholder="Select Role"
                value={formData.role || Role.EMPLOYEE}
                onChange={e => setFormData({...formData, role: e.target.value})}
                options={[
                    { value: Role.EMPLOYEE, label: 'Employee' },
                    { value: Role.MANAGER, label: 'Manager' }
                ]}
            />
          </div>
          
          {!formData._id && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> The employee will be able to login using the email and password you set here.
              </p>
            </div>
          )}

           <div className="border-t border-slate-100 pt-5">
             <label className="block text-sm font-semibold text-slate-700 mb-3">Profile Image</label>
             <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 overflow-hidden shrink-0">
                  {formData.avatar ? (
                    <img src={formData.avatar} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <Upload size={24} className="text-slate-400" />
                  )}
                </div>
                
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer bg-white hover:bg-slate-50 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium shadow-sm transition-colors text-slate-700">
                        Choose File
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </label>
                    {formData.avatar && (
                      <button 
                        type="button" 
                        onClick={removeImage}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove image"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {formData.avatar ? 'Image selected' : 'No file chosen (JPG, PNG)'}
                  </p>
                </div>
             </div>
          </div>
          
          <div className="flex justify-end space-x-3 mt-4 pt-5 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Details</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EmployeeManagement;