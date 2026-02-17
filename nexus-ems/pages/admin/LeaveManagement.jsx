import React, { useState, useEffect } from 'react';
import { db } from '../../services/mockData';
import { LeaveStatus } from '../../types';
import Button from '../../components/ui/Button';
import { CheckCircle, XCircle, Clock, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

const LeaveManagement = () => {
  const [leaves, setLeaves] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Sort leaves by date descending
    const allLeaves = db.leaves.getAll().sort((a, b) => 
      new Date(b.appliedOn).getTime() - new Date(a.appliedOn).getTime()
    );
    setLeaves(allLeaves);
    setUsers(db.users.getAll());
  };

  const handleStatusChange = (leave, status) => {
    const updatedLeave = { ...leave, status };
    db.leaves.save(updatedLeave);
    loadData();
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to permanently delete this leave request?')) {
      db.leaves.delete(id);
      loadData();
    }
  };

  const getUser = (userId) => users.find(u => u._id === userId);

  const getStatusBadge = (status) => {
    switch (status) {
      case LeaveStatus.APPROVED:
        return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 flex items-center w-fit"><CheckCircle size={12} className="mr-1"/> Approved</span>;
      case LeaveStatus.REJECTED:
        return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 flex items-center w-fit"><XCircle size={12} className="mr-1"/> Rejected</span>;
      default:
        return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 flex items-center w-fit"><Clock size={12} className="mr-1"/> Pending</span>;
    }
  }; 

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Leave Requests</h1>

      <div className="overflow-hidden bg-white rounded-lg shadow border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {leaves.map((leave) => {
              const user = getUser(leave.userId);
              return (
                <tr key={leave._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs">
                        {user?.firstName[0]}
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</div>
                        <div className="text-xs text-gray-500">{formatDate(leave.appliedOn)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {leave.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>From: {formatDate(leave.startDate)}</div>
                    <div>To: {formatDate(leave.endDate)}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                    {leave.reason}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(leave.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                        {leave.status === LeaveStatus.PENDING && (
                            <>
                                <button 
                                onClick={() => handleStatusChange(leave, LeaveStatus.APPROVED)}
                                className="text-green-600 hover:text-green-900 bg-green-50 p-1 rounded"
                                title="Approve"
                                >
                                <CheckCircle size={18} />
                                </button>
                                <button 
                                onClick={() => handleStatusChange(leave, LeaveStatus.REJECTED)}
                                className="text-red-600 hover:text-red-900 bg-red-50 p-1 rounded"
                                title="Reject"
                                >
                                <XCircle size={18} />
                                </button>
                            </>
                        )}
                        <button 
                            onClick={() => handleDelete(leave._id)}
                            className="text-gray-400 hover:text-red-600 p-1 rounded"
                            title="Delete"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {leaves.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                  No leave requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaveManagement;