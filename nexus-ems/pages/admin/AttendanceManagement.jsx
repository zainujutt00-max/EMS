import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db, backend } from '../../services/mockData';
import { formatDate, formatTime, calculateDuration } from '../../utils/helpers';
import { 
  Clock, 
  Calendar, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Users,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import { motion } from 'framer-motion';

const AttendanceManagement = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    userId: '',
    date: new Date().toISOString().split('T')[0],
    clockIn: '',
    clockOut: '',
    status: 'PRESENT',
    notes: ''
  });
  
  // Statistics
  const [stats, setStats] = useState({
    totalEmployees: 0,
    present: 0,
    absent: 0,
    late: 0,
    halfDay: 0
  });

  useEffect(() => {
    loadData();
  }, [selectedDate, selectedEmployee, selectedStatus, startDate, endDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load employees
      const employeeList = await backend.getEmployees();
      setEmployees(employeeList);
      
      // Try to load from backend first
      try {
        const params = new URLSearchParams();
        if (selectedEmployee) params.append('userId', selectedEmployee);
        if (selectedStatus) params.append('status', selectedStatus);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        
        const token = localStorage.getItem('nexus_auth_token') || localStorage.getItem('token');
        const response = await fetch(`/api/attendance?${params.toString()}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setRecords(data.data || []);
          calculateStats(data.data || [], employeeList);
        } else {
          throw new Error('Failed to fetch from backend');
        }
      } catch (backendError) {
        console.log('Backend not available, using localStorage');
        // Fallback to localStorage
        const allRecords = db.attendance.getAll();
        let filtered = allRecords;
        
        if (selectedEmployee) {
          filtered = filtered.filter(r => r.userId === selectedEmployee);
        }
        if (selectedStatus) {
          filtered = filtered.filter(r => r.status === selectedStatus);
        }
        if (startDate && endDate) {
          filtered = filtered.filter(r => r.date >= startDate && r.date <= endDate);
        }
        
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        setRecords(filtered);
        calculateStats(filtered, employeeList);
      }
    } catch (err) {
      console.error('Error loading attendance:', err);
      setError('Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (attendanceRecords, employeeList) => {
    const todayRecords = attendanceRecords.filter(r => r.date === selectedDate);
    
    setStats({
      totalEmployees: employeeList.length,
      present: todayRecords.filter(r => r.status === 'PRESENT').length,
      absent: employeeList.length - todayRecords.length,
      late: todayRecords.filter(r => r.status === 'LATE').length,
      halfDay: todayRecords.filter(r => r.status === 'HALF_DAY').length
    });
  };

  const handleAddAttendance = async () => {
    try {
      setError(null);
      
      // Try backend first
      try {
        const token = localStorage.getItem('nexus_auth_token') || localStorage.getItem('token');
        const response = await fetch('/api/attendance', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          setShowAddModal(false);
          resetForm();
          loadData();
          return;
        }
      } catch (backendError) {
        console.log('Backend not available, using localStorage');
      }
      
      // Fallback to localStorage
      const newRecord = {
        _id: Date.now().toString(),
        ...formData,
        clockIn: new Date(formData.clockIn).toISOString(),
        clockOut: formData.clockOut ? new Date(formData.clockOut).toISOString() : null,
        isManualEntry: true,
        createdBy: user._id
      };
      
      db.attendance.save(newRecord);
      setShowAddModal(false);
      resetForm();
      loadData();
    } catch (err) {
      console.error('Error adding attendance:', err);
      setError('Failed to add attendance record');
    }
  };

  const handleEditAttendance = async () => {
    try {
      setError(null);
      
      // Try backend first
      try {
        const token = localStorage.getItem('nexus_auth_token') || localStorage.getItem('token');
        const response = await fetch(`/api/attendance/${selectedRecord._id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          setShowEditModal(false);
          setSelectedRecord(null);
          resetForm();
          loadData();
          return;
        }
      } catch (backendError) {
        console.log('Backend not available, using localStorage');
      }
      
      // Fallback to localStorage
      const updated = {
        ...selectedRecord,
        ...formData,
        clockIn: new Date(formData.clockIn).toISOString(),
        clockOut: formData.clockOut ? new Date(formData.clockOut).toISOString() : null,
        updatedBy: user._id
      };
      
      db.attendance.save(updated);
      setShowEditModal(false);
      setSelectedRecord(null);
      resetForm();
      loadData();
    } catch (err) {
      console.error('Error updating attendance:', err);
      setError('Failed to update attendance record');
    }
  };

  const handleDeleteAttendance = async () => {
    try {
      setError(null);
      
      // Try backend first
      try {
        const token = localStorage.getItem('nexus_auth_token') || localStorage.getItem('token');
        const response = await fetch(`/api/attendance/${selectedRecord._id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          setShowDeleteModal(false);
          setSelectedRecord(null);
          loadData();
          return;
        }
      } catch (backendError) {
        console.log('Backend not available, using localStorage');
      }
      
      // Fallback to localStorage
      db.attendance.delete(selectedRecord._id);
      setShowDeleteModal(false);
      setSelectedRecord(null);
      loadData();
    } catch (err) {
      console.error('Error deleting attendance:', err);
      setError('Failed to delete attendance record');
    }
  };

  const openEditModal = (record) => {
    setSelectedRecord(record);
    setFormData({
      userId: record.userId,
      date: record.date,
      clockIn: new Date(record.clockIn).toISOString().slice(0, 16),
      clockOut: record.clockOut ? new Date(record.clockOut).toISOString().slice(0, 16) : '',
      status: record.status,
      notes: record.notes || ''
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (record) => {
    setSelectedRecord(record);
    setShowDeleteModal(true);
  };

  const resetForm = () => {
    setFormData({
      userId: '',
      date: new Date().toISOString().split('T')[0],
      clockIn: '',
      clockOut: '',
      status: 'PRESENT',
      notes: ''
    });
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'PRESENT': return 'text-green-600 bg-green-50';
      case 'ABSENT': return 'text-red-600 bg-red-50';
      case 'HALF_DAY': return 'text-yellow-600 bg-yellow-50';
      case 'LATE': return 'text-orange-600 bg-orange-50';
      case 'ON_LEAVE': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getEmployeeName = (userId) => {
    const employee = employees.find(e => e._id === userId || e.id === userId);
    return employee ? `${employee.firstName || employee.name?.split(' ')[0] || ''} ${employee.lastName || employee.name?.split(' ').slice(1).join(' ') || ''}`.trim() : 'Unknown';
  };

  const filteredRecords = records.filter(record => {
    const employeeName = getEmployeeName(record.userId).toLowerCase();
    return employeeName.includes(searchTerm.toLowerCase());
  });

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 shadow-sm border border-slate-200"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${color} bg-opacity-10`}>
          <Icon className={`h-6 w-6 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
    </motion.div>
  );

  if (loading && records.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Clock className="h-12 w-12 text-primary-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading attendance records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance Management</h1>
          <p className="text-slate-500 mt-1">Track and manage employee attendance</p>
        </div>
        <Button onClick={() => setShowAddModal(true)} className="flex items-center gap-2">
          <Plus size={18} />
          Add Attendance
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={Users} label="Total Employees" value={stats.totalEmployees} color="bg-blue-500" />
        <StatCard icon={CheckCircle} label="Present" value={stats.present} color="bg-green-500" />
        <StatCard icon={XCircle} label="Absent" value={stats.absent} color="bg-red-500" />
        <StatCard icon={Clock} label="Late" value={stats.late} color="bg-orange-500" />
        <StatCard icon={AlertCircle} label="Half Day" value={stats.halfDay} color="bg-yellow-500" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Search Employee</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
              <Input
                type="text"
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Employee</label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Employees</option>
              {employees.map(emp => (
                <option key={emp._id || emp.id} value={emp._id || emp.id}>
                  {emp.firstName || emp.name?.split(' ')[0] || ''} {emp.lastName || emp.name?.split(' ').slice(1).join(' ') || ''}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Status</option>
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="HALF_DAY">Half Day</option>
              <option value="LATE">Late</option>
              <option value="ON_LEAVE">On Leave</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Start Date</label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">End Date</label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
        
        <div className="mt-4 flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setSearchTerm('');
              setSelectedEmployee('');
              setSelectedStatus('');
              setStartDate('');
              setEndDate('');
            }}
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Clock In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Clock Out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Work Hours</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredRecords.map((record) => (
                <tr key={record._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-900">{getEmployeeName(record.userId)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {formatDate(record.date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    <div className="flex items-center">
                      <Clock size={14} className="mr-1 text-slate-400" />
                      {formatTime(record.clockIn)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {record.clockOut ? (
                      <div className="flex items-center">
                        <Clock size={14} className="mr-1 text-slate-400" />
                        {formatTime(record.clockOut)}
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    {calculateDuration(record.clockIn, record.clockOut)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(record.status)}`}>
                      {record.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(record)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => openDeleteModal(record)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="h-8 w-8 text-slate-300 mb-2" />
                      <p>No attendance records found.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Attendance Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
        title="Add Attendance Record"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Employee *</label>
            <select
              value={formData.userId}
              onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select Employee</option>
              {employees.map(emp => (
                <option key={emp._id || emp.id} value={emp._id || emp.id}>
                  {emp.firstName || emp.name?.split(' ')[0] || ''} {emp.lastName || emp.name?.split(' ').slice(1).join(' ') || ''}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Date *</label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Clock In *</label>
            <Input
              type="datetime-local"
              value={formData.clockIn}
              onChange={(e) => setFormData({ ...formData, clockIn: e.target.value })}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Clock Out</label>
            <Input
              type="datetime-local"
              value={formData.clockOut}
              onChange={(e) => setFormData({ ...formData, clockOut: e.target.value })}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Status *</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="HALF_DAY">Half Day</option>
              <option value="LATE">Late</option>
              <option value="ON_LEAVE">On Leave</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Notes</label>
            <textarea
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add any notes..."
            />
          </div>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setShowAddModal(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleAddAttendance}>
              Add Attendance
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Attendance Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedRecord(null);
          resetForm();
        }}
        title="Edit Attendance Record"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Employee</label>
            <Input
              type="text"
              value={getEmployeeName(formData.userId)}
              disabled
              className="bg-slate-50"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Date</label>
            <Input
              type="date"
              value={formData.date}
              disabled
              className="bg-slate-50"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Clock In *</label>
            <Input
              type="datetime-local"
              value={formData.clockIn}
              onChange={(e) => setFormData({ ...formData, clockIn: e.target.value })}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Clock Out</label>
            <Input
              type="datetime-local"
              value={formData.clockOut}
              onChange={(e) => setFormData({ ...formData, clockOut: e.target.value })}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Status *</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="HALF_DAY">Half Day</option>
              <option value="LATE">Late</option>
              <option value="ON_LEAVE">On Leave</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Notes</label>
            <textarea
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add any notes..."
            />
          </div>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setShowEditModal(false);
                setSelectedRecord(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleEditAttendance}>
              Update Attendance
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedRecord(null);
        }}
        title="Delete Attendance Record"
      >
        <div className="space-y-4">
          <p className="text-slate-600">
            Are you sure you want to delete this attendance record? This action cannot be undone.
          </p>
          
          {selectedRecord && (
            <div className="bg-slate-50 p-4 rounded-lg">
              <p className="text-sm text-slate-600">
                <strong>Employee:</strong> {getEmployeeName(selectedRecord.userId)}
              </p>
              <p className="text-sm text-slate-600">
                <strong>Date:</strong> {formatDate(selectedRecord.date)}
              </p>
              <p className="text-sm text-slate-600">
                <strong>Status:</strong> {selectedRecord.status}
              </p>
            </div>
          )}
          
          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteModal(false);
                setSelectedRecord(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteAttendance}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AttendanceManagement;
