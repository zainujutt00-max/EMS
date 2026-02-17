import React, { useState, useEffect } from 'react';
import { db } from '../../services/mockData';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import { Plus, Edit2, Trash2, Users } from 'lucide-react';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setDepartments(db.departments.getAll());
    setUsers(db.users.getAll());
  };

  const handleSave = (e) => {
    e.preventDefault();
    const newDept = {
      _id: formData._id || Date.now().toString(),
      name: formData.name || '',
      description: formData.description || '',
      managerId: formData.managerId
    };
    
    db.departments.save(newDept);
    setIsModalOpen(false);
    loadData();
    setFormData({});
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure? This will not delete employees in this department.')) {
      db.departments.delete(id);
      loadData();
    }
  };

  const getManagerName = (managerId) => {
    if (!managerId) return 'Not Assigned';
    const manager = users.find(u => u._id === managerId);
    return manager ? `${manager.firstName} ${manager.lastName}` : 'Unknown';
  };

  const getEmployeeCount = (deptId) => {
    return users.filter(u => u.departmentId === deptId).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
        <Button onClick={() => { setFormData({}); setIsModalOpen(true); }}>
          <Plus size={16} className="mr-2" /> Add Department
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => (
          <div key={dept._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
                  <Users size={24} />
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => { setFormData(dept); setIsModalOpen(true); }} className="text-gray-400 hover:text-indigo-600 transition-colors p-1">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(dept._id)} className="text-gray-400 hover:text-red-600 transition-colors p-1">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">{dept.name}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2 h-10">{dept.description || 'No description provided.'}</p>
              
              <div className="space-y-2 pt-4 border-t border-slate-50">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Manager:</span>
                  <span className="font-medium text-gray-900 truncate max-w-[150px]">{getManagerName(dept.managerId)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Employees:</span>
                  <span className="font-medium text-gray-900">{getEmployeeCount(dept._id)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={formData._id ? "Edit Department" : "Add Department"}>
        <form onSubmit={handleSave} className="space-y-5">
          <Input 
            label="Department Name" 
            required 
            value={formData.name || ''} 
            onChange={e => setFormData({...formData, name: e.target.value})} 
          />
          
          <Select 
            label="Manager"
            placeholder="Select Manager"
            value={formData.managerId || ''}
            onChange={e => setFormData({...formData, managerId: e.target.value})}
            options={users.map(u => ({ value: u._id, label: `${u.firstName} ${u.lastName}` }))}
          />

          <div>
            <label className="block text-[10px] font-bold text-primary-600 mb-1 ml-4 uppercase tracking-wide">Description</label>
            <textarea 
              className="w-full bg-slate-50 rounded-lg border-b-2 border-slate-200 px-4 py-3 outline-none focus:border-primary-500 transition-colors resize-none"
              rows={3}
              placeholder="Enter department description..."
              value={formData.description || ''}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>
          
          <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Department</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DepartmentManagement;