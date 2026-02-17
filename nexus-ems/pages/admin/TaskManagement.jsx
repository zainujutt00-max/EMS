import React, { useState, useEffect } from 'react';
import { db } from '../../services/mockData';
import { TaskStatus, TaskPriority } from '../../types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import { Plus, Trash2, Calendar, User as UserIcon, CheckCircle2, Circle, Clock, PlayCircle, AlertCircle } from 'lucide-react';
import { formatDate } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

const TaskManagement = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState('');
  
  const [formData, setFormData] = useState({
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.PENDING
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Sort tasks by created date descending
    const allTasks = db.tasks.getAll().sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setTasks(allTasks);
    
    // Load all users for looking up names
    const users = db.users.getAll();
    setAllUsers(users);
    
    // Get only employees/managers to assign tasks to (filter out ADMINs if desired, or keep all)
    // Assuming Admins assign to others mostly
    const assignableUsers = users.filter(u => u.role !== 'ADMIN');
    setEmployees(assignableUsers);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!user) return;

    const newTask = {
      _id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      assignedTo: formData.assignedTo,
      assignedBy: user._id,
      dueDate: formData.dueDate,
      status: TaskStatus.PENDING,
      priority: formData.priority || TaskPriority.MEDIUM,
      createdAt: new Date().toISOString()
    };
    
    db.tasks.save(newTask);
    setIsModalOpen(false);
    setFormData({ priority: TaskPriority.MEDIUM, status: TaskStatus.PENDING });
    loadData();
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this task?')) {
      db.tasks.delete(id);
      loadData();
    }
  };

  const handleStatusChange = (task, newStatus) => {
    const updated = { ...task, status: newStatus };
    db.tasks.save(updated);
    loadData();
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case TaskPriority.HIGH: return 'bg-red-50 text-red-700 border-red-100';
      case TaskPriority.MEDIUM: return 'bg-amber-50 text-amber-700 border-amber-100';
      case TaskPriority.LOW: return 'bg-blue-50 text-blue-700 border-blue-100';
      default: return 'bg-slate-50 text-slate-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case TaskStatus.COMPLETED: return <CheckCircle2 size={16} className="text-emerald-500" />;
      case TaskStatus.IN_PROGRESS: return <Clock size={16} className="text-indigo-500" />;
      default: return <Circle size={16} className="text-slate-400" />;
    }
  };

  const getUserName = (id) => {
    const u = allUsers.find(user => user._id === id);
    return u ? `${u.firstName} ${u.lastName}` : 'Unknown User';
  };

  const isOverdue = (dateStr, status) => {
    if (status === TaskStatus.COMPLETED) return false;
    const due = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to compare dates only
    return due < today;
  };

  const filteredTasks = tasks.filter(t => {
      const assignedName = getUserName(t.assignedTo);
      const searchStr = `${t.title} ${assignedName}`.toLowerCase();
      return searchStr.includes(filter.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-2xl font-bold text-gray-900">Task Management</h1>
           <p className="text-slate-500 mt-1">Assign and monitor daily tasks for the team.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
            <input 
              placeholder="Search tasks..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary-500 w-full md:w-64"
            />
            <Button onClick={() => setIsModalOpen(true)} className="shrink-0">
            <Plus size={16} className="mr-2" /> Assign Task
            </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Task Details</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Assigned To</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Assigned By</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredTasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                const assignedUser = allUsers.find(u => u._id === task.assignedTo);
                
                return (
                  <tr key={task._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-gray-900">{task.title}</div>
                      <div className="text-xs text-gray-500 truncate max-w-[200px]" title={task.description}>{task.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                       <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                             {assignedUser?.firstName?.[0]}
                          </div>
                          <div className="text-sm text-gray-700">{assignedUser ? `${assignedUser.firstName} ${assignedUser.lastName}` : 'Unknown'}</div>
                       </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getUserName(task.assignedBy)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                       <div className={`flex items-center gap-1.5 ${overdue ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                           <Calendar size={14} />
                           {formatDate(task.dueDate)}
                           {overdue && <AlertCircle size={14} className="text-red-500" />}
                       </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                       <div className="flex items-center gap-2">
                          {getStatusIcon(task.status)}
                          <span className={`text-sm font-medium ${
                              task.status === TaskStatus.COMPLETED ? 'text-emerald-600' : 
                              task.status === TaskStatus.IN_PROGRESS ? 'text-indigo-600' : 'text-slate-500'
                          }`}>
                              {task.status.replace('_', ' ')}
                          </span>
                       </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end items-center gap-1">
                          {task.status === TaskStatus.PENDING && (
                            <button
                              onClick={() => handleStatusChange(task, TaskStatus.IN_PROGRESS)}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="Mark In Progress"
                            >
                              <PlayCircle size={16} />
                            </button>
                          )}
                          <button 
                              onClick={() => handleDelete(task._id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Task" 
                          >
                              <Trash2 size={16} />
                          </button>
                        </div>
                    </td>
                  </tr>
                );
              })}
              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-sm text-gray-500">
                     No tasks found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Assign New Task">
        <form onSubmit={handleSave} className="space-y-5">
          <Input 
            label="Task Title" 
            required 
            value={formData.title || ''} 
            onChange={e => setFormData({...formData, title: e.target.value})} 
            placeholder="e.g. Prepare Monthly Report"
          />
          
          <div>
            <label className="block text-[10px] font-bold text-primary-600 mb-1 ml-4 uppercase tracking-wide">Description</label>
            <textarea 
              className="w-full bg-slate-50 rounded-lg border-b-2 border-slate-200 px-4 py-3 outline-none focus:border-primary-500 transition-colors resize-none"
              rows={3}
              required
              placeholder="Enter task details..."
              value={formData.description || ''}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
             <Select 
                label="Assign To"
                placeholder="Select Employee"
                required
                value={formData.assignedTo || ''}
                onChange={e => setFormData({...formData, assignedTo: e.target.value})}
                options={employees.map(e => ({ value: e._id, label: `${e.firstName} ${e.lastName} (${e.designation || 'No Role'})` }))}
             />
             
             <Input 
                label="Due Date"
                type="date"
                required
                value={formData.dueDate || ''}
                onChange={e => setFormData({...formData, dueDate: e.target.value})}
             />
          </div>

          <Select 
            label="Priority"
            placeholder="Select Priority"
            required
            value={formData.priority}
            onChange={e => setFormData({...formData, priority: e.target.value})}
            options={[
                { value: TaskPriority.LOW, label: 'Low' },
                { value: TaskPriority.MEDIUM, label: 'Medium' },
                { value: TaskPriority.HIGH, label: 'High' },
            ]}
          />

          <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Assign Task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TaskManagement;