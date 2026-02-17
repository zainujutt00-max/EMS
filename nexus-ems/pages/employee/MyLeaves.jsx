import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../services/mockData';
import { LeaveType, LeaveStatus } from '../../types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import { Plus, Calendar, Clock, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

const MyLeaves = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: LeaveType.CASUAL
  });

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = () => {
    if (!user) return;
    const allLeaves = db.leaves.getAll();
    const myLeaves = allLeaves
      .filter((l) => l.userId === user._id)
      .sort((a, b) => new Date(b.appliedOn).getTime() - new Date(a.appliedOn).getTime());
    setLeaves(myLeaves);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) return;

    const newLeave = {
      _id: Date.now().toString(),
      userId: user._id,
      type: formData.type || LeaveType.CASUAL,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
      status: LeaveStatus.PENDING,
      appliedOn: new Date().toISOString()
    };

    db.leaves.save(newLeave);
    setIsModalOpen(false);
    setFormData({ type: LeaveType.CASUAL });
    loadData();
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to cancel this leave request?')) {
        db.leaves.delete(id);
        loadData();
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case LeaveStatus.APPROVED:
        return <span className="text-green-700 bg-green-50 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center w-fit border border-green-100"><CheckCircle size={12} className="mr-1.5"/> Approved</span>;
      case LeaveStatus.REJECTED:
        return <span className="text-red-700 bg-red-50 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center w-fit border border-red-100"><XCircle size={12} className="mr-1.5"/> Rejected</span>;
      default:
        return <span className="text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center w-fit border border-amber-100"><Clock size={12} className="mr-1.5"/> Pending</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">My Leaves</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus size={16} className="mr-2" /> Apply Leave
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Dates</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Days</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Reason</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Applied On</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {leaves.map((leave) => {
                const dayCount = Math.ceil((new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / (1000 * 3600 * 24)) + 1;
                return (
                  <tr key={leave._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {leave.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                       {formatDate(leave.startDate)} <span className="text-gray-300 mx-1">→</span> {formatDate(leave.endDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-700">
                      {dayCount}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {leave.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(leave.appliedOn)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(leave.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                        {leave.status === LeaveStatus.PENDING && (
                            <button 
                                onClick={() => handleDelete(leave._id)}
                                className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors" 
                                title="Cancel Request"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                    </td>
                  </tr>
                );
              })}
              {leaves.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-sm text-gray-500">
                     <div className="flex flex-col items-center justify-center gap-2">
                        <Calendar className="text-gray-300" size={32} />
                        <p>No leave history found. Time for a break?</p>
                     </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Apply for Leave">
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <Select 
            label="Leave Type"
            placeholder="Select type"
            value={formData.type}
            onChange={e => setFormData({...formData, type: e.target.value})}
            options={Object.values(LeaveType).map(type => ({ value: type, label: type }))}
          />
          
          <div className="grid grid-cols-2 gap-5">
            <Input 
              label="Start Date" 
              type="date" 
              required 
              value={formData.startDate || ''} 
              onChange={e => setFormData({...formData, startDate: e.target.value})} 
            />
            <Input 
              label="End Date" 
              type="date" 
              required 
              value={formData.endDate || ''} 
              onChange={e => setFormData({...formData, endDate: e.target.value})} 
            />
          </div>

          <div>
             <label className="block text-[10px] font-bold text-primary-600 mb-1 ml-4 uppercase tracking-wide">Reason</label>
            <textarea 
              className="w-full bg-slate-50 rounded-lg border-b-2 border-slate-200 px-4 py-3 outline-none focus:border-primary-500 transition-colors resize-none"
              rows={3}
              required
              placeholder="Why are you taking leave?"
              value={formData.reason || ''}
              onChange={e => setFormData({...formData, reason: e.target.value})}
            />
          </div>

          <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyLeaves;