import React, { useState, useEffect } from 'react';
import { db } from '../../services/mockData';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { Plus, Trash2, Edit2, X, RefreshCw } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/helpers';

const SalaryManagement = () => {
  const [salaries, setSalaries] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  
  const [formData, setFormData] = useState({
    _id: '',
    departmentId: '',
    userId: '',
    basicSalary: '',
    deductions: '',
    payDate: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSalaries(db.salaries.getAll());
    setDepartments(db.departments.getAll());
    setEmployees(db.users.getAll());
  };

  const handleSave = (e) => {
    e.preventDefault();
    
    const basic = Number(formData.basicSalary);
    const deductions = Number(formData.deductions);
    const net = basic - deductions;

    const newSalary = {
      _id: formData._id || Date.now().toString(),
      departmentId: formData.departmentId,
      userId: formData.userId,
      basicSalary: basic,
      deductions: deductions,
      netSalary: net,
      payDate: formData.payDate,
      status: 'PAID'
    };
    
    db.salaries.save(newSalary);
    loadData();
    resetForm();
  };

  const handleEdit = (record) => {
    setFormData({
      _id: record._id,
      departmentId: record.departmentId,
      userId: record.userId,
      basicSalary: record.basicSalary.toString(),
      deductions: record.deductions.toString(),
      payDate: record.payDate
    });
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    if (confirm('Delete this salary record?')) {
      db.salaries.delete(id);
      loadData();
      if (formData._id === id) resetForm();
    }
  };

  const resetForm = () => {
    setFormData({
      _id: '',
      departmentId: '',
      userId: '',
      basicSalary: '',
      deductions: '',
      payDate: ''
    });
  };

  // Filter employees based on selected department
  const filteredEmployees = employees.filter(e => e.departmentId === formData.departmentId);

  const getEmpName = (id) => {
    const u = employees.find(e => e._id === id);
    return u ? `${u.firstName} ${u.lastName}` : 'Unknown';
  };

  const getDeptName = (id) => {
    const d = departments.find(dep => dep._id === id);
    return d ? d.name : 'Unknown';
  }; 

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Salary Management</h1>

      {/* Salary Form */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200 relative overflow-hidden">
        {formData._id && (
           <div className="absolute top-4 right-4">
              <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full font-bold flex items-center shadow-sm border border-amber-200">
                 <Edit2 size={12} className="mr-1"/> Editing Mode
              </span>
           </div>
        )}
        <h2 className="text-lg font-bold text-gray-900 mb-6">
          {formData._id ? 'Edit Salary Record' : 'Process New Salary'}
        </h2>
        
        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <Select 
            label="Department"
            placeholder="Select Department"
            required
            value={formData.departmentId}
            onChange={e => setFormData({...formData, departmentId: e.target.value, userId: ''})}
            options={departments.map(d => ({ value: d._id, label: d.name }))}
          />

          <Select 
            label="Employee"
            placeholder={!formData.departmentId ? "Select Department First" : "Select Employee"}
            required
            value={formData.userId}
            onChange={e => {
                  const emp = employees.find(u => u._id === e.target.value);
                  setFormData({
                      ...formData, 
                      userId: e.target.value,
                      basicSalary: emp ? emp.salary.toString() : ''
                  });
              }}
            options={filteredEmployees.map(e => ({ value: e._id, label: `${e.firstName} ${e.lastName} (${e._id})` }))}
          />

          <Input 
            label="Basic Salary" 
            type="number" 
            required 
            value={formData.basicSalary} 
            onChange={e => setFormData({...formData, basicSalary: e.target.value})}
            placeholder="0.00"
          />

          <Input 
            label="Deductions" 
            type="number" 
            required 
            value={formData.deductions} 
            onChange={e => setFormData({...formData, deductions: e.target.value})}
            placeholder="0.00"
          />

          <Input 
            label="Pay Date" 
            type="date" 
            required 
            value={formData.payDate} 
            onChange={e => setFormData({...formData, payDate: e.target.value})}
          />

          <div className="md:col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t border-slate-50">
             {formData._id && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                   <X size={18} className="mr-2" /> Cancel
                </Button>
             )}
            <Button type="submit" className="w-full md:w-auto shadow-lg shadow-primary-500/20">
              {formData._id ? (
                  <><RefreshCw size={18} className="mr-2" /> Update Record</>
              ) : (
                  <><Plus size={18} className="mr-2" /> Process Salary</>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* Salary History Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg font-bold text-gray-900">Salary History</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
                <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Department</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Pay Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Basic</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Deductions</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Net Salary</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
                {salaries.map((s) => (
                <tr key={s._id} className={`transition-colors hover:bg-slate-50 ${formData._id === s._id ? "bg-indigo-50/60" : ""}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{getEmpName(s.userId)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getDeptName(s.departmentId)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{formatDate(s.payDate)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatCurrency(s.basicSalary)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-500">-{formatCurrency(s.deductions)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-600">{formatCurrency(s.netSalary)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                            <button onClick={() => handleEdit(s)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                <Edit2 size={16} />
                            </button>
                            <button onClick={() => handleDelete(s._id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </td>
                </tr>
                ))}
                {salaries.length === 0 && (
                    <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-sm text-gray-500">No salary records found.</td>
                    </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default SalaryManagement;