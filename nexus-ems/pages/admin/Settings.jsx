import React, { useState, useEffect } from 'react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [message, setMessage] = useState('');
  const [resetRequests, setResetRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [actionType, setActionType] = useState(''); // 'approve' or 'reject'

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadResetRequests();
    }
  }, [user]);

  const loadResetRequests = async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('nexus_auth_token');
      const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
      const response = await fetch(`${API_BASE}/api/auth/password-reset/requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setResetRequests(data);
      }
    } catch (err) {
      console.error('Failed to load reset requests:', err);
    }
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setMessage('New passwords do not match.');
      return;
    }
    // In a real app, call API to change password
    setMessage('Password changed successfully (Mock).');
    setPasswords({ current: '', new: '', confirm: '' });
  };

  const handleApprove = async () => {
    if (!newPassword || newPassword.length < 6) {
      alert('New password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('nexus_auth_token');
      const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
      const response = await fetch(`${API_BASE}/api/auth/password-reset/approve/${selectedRequest._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword, adminNotes }),
      });

      if (response.ok) {
        setIsModalOpen(false);
        setSelectedRequest(null);
        setNewPassword('');
        setAdminNotes('');
        loadResetRequests();
        alert('Password reset approved successfully');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to approve request');
      }
    } catch (err) {
      alert('Error approving request');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('nexus_auth_token');
      const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
      const response = await fetch(`${API_BASE}/api/auth/password-reset/reject/${selectedRequest._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ adminNotes }),
      });

      if (response.ok) {
        setIsModalOpen(false);
        setSelectedRequest(null);
        setAdminNotes('');
        loadResetRequests();
        alert('Password reset request rejected');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to reject request');
      }
    } catch (err) {
      alert('Error rejecting request');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (request, type) => {
    setSelectedRequest(request);
    setActionType(type);
    setIsModalOpen(true);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', icon: Clock },
      approved: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: CheckCircle2 },
      completed: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: CheckCircle2 },
      rejected: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: XCircle },
    };
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${badge.bg} ${badge.text} ${badge.border}`}>
        <Icon size={12} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-xl font-semibold mb-6 flex items-center">
            <Lock className="mr-2 text-primary-600" size={24} />
            Change Password
        </h2>
        
        <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
            <Input
                label="Current Password"
                type="password"
                required
                value={passwords.current}
                onChange={e => setPasswords({...passwords, current: e.target.value})}
            />
            <Input
                label="New Password"
                type="password"
                required
                value={passwords.new}
                onChange={e => setPasswords({...passwords, new: e.target.value})}
            />
            <Input
                label="Confirm New Password"
                type="password"
                required
                value={passwords.confirm}
                onChange={e => setPasswords({...passwords, confirm: e.target.value})}
            />

            {message && (
                <div className={`p-3 rounded text-sm ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message}
                </div>
            )}

            <Button type="submit">Update Password</Button>
        </form>
      </div>

      {/* Password Reset Requests Management (Admin Only) */}
      {user?.role === 'ADMIN' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <h2 className="text-xl font-semibold mb-6 flex items-center">
            <Mail className="mr-2 text-primary-600" size={24} />
            Password Reset Requests
          </h2>

          {resetRequests.length === 0 ? (
            <p className="text-gray-500 text-sm">No password reset requests at this time.</p>
          ) : (
            <div className="space-y-4">
              {resetRequests.map((request) => (
                <div
                  key={request._id}
                  className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-slate-900">{request.employeeName}</span>
                        {getStatusBadge(request.status)}
                      </div>
                      <p className="text-sm text-slate-600">{request.employeeEmail}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Requested: {new Date(request.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded p-3 mb-3">
                    <p className="text-sm text-slate-700">{request.message}</p>
                  </div>

                  {request.adminNotes && (
                    <div className="bg-blue-50 border border-blue-100 rounded p-3 mb-3">
                      <p className="text-xs font-semibold text-blue-900 mb-1">Admin Notes:</p>
                      <p className="text-sm text-blue-700">{request.adminNotes}</p>
                    </div>
                  )}

                  {request.status === 'pending' && (
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        onClick={() => openModal(request, 'approve')}
                        className="bg-emerald-600 hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={16} className="mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openModal(request, 'reject')}
                        className="border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <XCircle size={16} className="mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}

                  {request.status !== 'pending' && request.handledAt && (
                    <p className="text-xs text-slate-400 mt-2">
                      Handled: {new Date(request.handledAt).toLocaleString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <h2 className="text-xl font-semibold mb-4">System Info</h2>
          <div className="space-y-2 text-sm text-gray-600">
              <p><span className="font-medium">User:</span> {user?.firstName} {user?.lastName} ({user?.role})</p>
              <p><span className="font-medium">Version:</span> 1.0.0</p>
              <p><span className="font-medium">Environment:</span> Production (Mock)</p>
          </div>
      </div>

      {/* Modal for Approve/Reject */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedRequest(null);
          setNewPassword('');
          setAdminNotes('');
        }}
        title={actionType === 'approve' ? 'Approve Password Reset' : 'Reject Password Reset Request'}
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-600 mb-2">
                <strong>Employee:</strong> {selectedRequest.employeeName} ({selectedRequest.employeeEmail})
              </p>
              <p className="text-sm text-slate-600 mb-4">
                <strong>Message:</strong> {selectedRequest.message}
              </p>
            </div>

            {actionType === 'approve' && (
              <Input
                label="New Password"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 6 characters)"
              />
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Admin Notes (Optional)
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add any notes about this request..."
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedRequest(null);
                  setNewPassword('');
                  setAdminNotes('');
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={actionType === 'approve' ? handleApprove : handleReject}
                isLoading={loading}
                className={actionType === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}
              >
                {actionType === 'approve' ? 'Approve & Reset Password' : 'Reject Request'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Settings;