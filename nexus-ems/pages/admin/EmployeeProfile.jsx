import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, backend } from '../../services/mockData';
import Button from '../../components/ui/Button';
import { 
  ArrowLeft, 
  Mail, 
  Briefcase, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Phone, 
  User as UserIcon,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDate, formatCurrency, formatTime, calculateDuration } from '../../utils/helpers';

// Moved outside to prevent re-creation on every render
const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 transition-transform hover:-translate-y-1 duration-200">
    <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
      <Icon className={`h-6 w-6 ${color.replace('bg-', 'text-')}`} />
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      <p className="text-lg font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

const EmployeeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [employee, setEmployee] = useState(null);
  const [department, setDepartment] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Reset state when ID changes
    setLoading(true);
    setEmployee(null);

    const loadEmployeeData = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        // Try to fetch from backend first
        const users = await backend.getEmployees();
        const user = users.find(u => u._id === id || u.id === id);
        
        if (user) {
          setEmployee(user);
          const depts = db.departments.getAll();
          setDepartment(depts.find(d => d._id === user.departmentId) || null);
          
          const allAttendance = db.attendance.getAll();
          setAttendance(allAttendance.filter(a => a.userId === id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
          
          const allLeaves = db.leaves.getAll();
          setLeaves(allLeaves.filter(l => l.userId === id).sort((a, b) => new Date(b.appliedOn).getTime() - new Date(a.appliedOn).getTime()));
        } else {
          // Fallback to localStorage if not found in backend
          const localUser = db.users.getById(id);
          if (localUser) {
            setEmployee(localUser);
            const depts = db.departments.getAll();
            setDepartment(depts.find(d => d._id === localUser.departmentId) || null);
            
            const allAttendance = db.attendance.getAll();
            setAttendance(allAttendance.filter(a => a.userId === id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            
            const allLeaves = db.leaves.getAll();
            setLeaves(allLeaves.filter(l => l.userId === id).sort((a, b) => new Date(b.appliedOn).getTime() - new Date(a.appliedOn).getTime()));
          }
        }
      } catch (error) {
        console.error('Error loading employee:', error);
        // Fallback to localStorage on error
        const localUser = db.users.getById(id);
        if (localUser) {
          setEmployee(localUser);
          const depts = db.departments.getAll();
          setDepartment(depts.find(d => d._id === localUser.departmentId) || null);
          
          const allAttendance = db.attendance.getAll();
          setAttendance(allAttendance.filter(a => a.userId === id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
          
          const allLeaves = db.leaves.getAll();
          setLeaves(allLeaves.filter(l => l.userId === id).sort((a, b) => new Date(b.appliedOn).getTime() - new Date(a.appliedOn).getTime()));
        }
      } finally {
        setLoading(false);
      }
    };

    loadEmployeeData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mb-4"></div>
        <p>Loading employee profile...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
           <UserIcon size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Employee Not Found</h2>
        <p className="text-slate-500">The employee with ID "{id}" does not exist.</p>
        <Button onClick={() => navigate('/admin/employees')}>
          <ArrowLeft size={16} className="mr-2" /> Return to List
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Navigation & Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/employees')}>
          <ArrowLeft size={16} className="mr-2" /> Back
        </Button>
        <h1 className="text-xl font-bold text-slate-900">Employee Profile</h1>
      </div>

      {/* Profile Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
      >
        <div className="h-32 bg-gradient-to-r from-primary-600 to-primary-800 relative">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        </div>
        <div className="px-8 pb-8">
          <div className="relative flex flex-col md:flex-row justify-between items-end -mt-12 mb-6 gap-4">
            <div className="flex items-end gap-6">
              <div className="h-24 w-24 rounded-full bg-white p-1 shadow-lg shrink-0">
                <div className="h-full w-full rounded-full bg-slate-100 overflow-hidden flex items-center justify-center text-2xl font-bold text-slate-400">
                  {employee.avatar ? (
                    <img src={employee.avatar} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <UserIcon size={40} />
                  )}
                </div>
              </div>
              <div className="pb-1">
                <h2 className="text-2xl font-bold text-slate-900">{employee.firstName} {employee.lastName}</h2>
                <div className="flex items-center gap-2 text-slate-500 text-sm flex-wrap">
                  <Briefcase size={14} />
                  <span>{employee.designation || 'Employee'}</span>
                  <span className="text-slate-300">•</span>
                  <span>{department?.name || 'No Department'}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mb-1">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                employee.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
              }`}>
                {employee.role}
              </span>
            </div>
          </div>

          <div className="flex gap-8 border-b border-slate-100 overflow-x-auto">
            {['overview', 'attendance', 'leaves'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-sm font-medium capitalize transition-colors relative whitespace-nowrap ${
                  activeTab === tab ? 'text-primary-600' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600" />
                )}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Content Area */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             <StatCard icon={Calendar} label="Joining Date" value={formatDate(employee.dateOfJoining)} color="bg-blue-500" />
             <StatCard icon={DollarSign} label="Base Salary" value={formatCurrency(employee.salary)} color="bg-emerald-500" />
             <StatCard icon={Clock} label="Days Present" value={attendance.filter(a => a.status === 'PRESENT').length} color="bg-amber-500" />
             <StatCard icon={FileText} label="Leaves Taken" value={leaves.filter(l => l.status === 'APPROVED').length} color="bg-indigo-500" />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                   <Mail size={18} />
                </div>
                <div>
                   <p className="text-sm text-slate-500">Email Address</p>
                   <p className="font-medium text-slate-900">{employee.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                   <Phone size={18} />
                </div>
                <div>
                   <p className="text-sm text-slate-500">Phone Number</p>
                   <p className="font-medium text-slate-900">{employee.phoneNumber || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                   <Calendar size={18} />
                </div>
                <div>
                   <p className="text-sm text-slate-500">Date of Birth</p>
                   <p className="font-medium text-slate-900">{employee.dob ? formatDate(employee.dob) : 'Not set'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                   <UserIcon size={18} />
                </div>
                <div>
                   <p className="text-sm text-slate-500">Gender</p>
                   <p className="font-medium text-slate-900">{employee.gender || 'Not specified'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                   <MapPin size={18} />
                </div>
                <div>
                   <p className="text-sm text-slate-500">Address</p>
                   <p className="font-medium text-slate-900">{employee.address || 'Not provided'}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'attendance' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Clock In</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Clock Out</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendance.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{formatDate(record.date)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        record.status === 'PRESENT' ? 'bg-green-50 text-green-700' : 
                        record.status === 'ABSENT' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-mono">{formatTime(record.clockIn)}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-mono">{record.clockOut ? formatTime(record.clockOut) : '--:--'}</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{calculateDuration(record.clockIn, record.clockOut)}</td>
                  </tr>
                ))}
                {attendance.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      <Clock className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                      No attendance records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {activeTab === 'leaves' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
           <div className="overflow-x-auto">
             <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Applied On</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Type</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Period</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Reason</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaves.map((leave) => (
                  <tr key={leave._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-sm text-slate-500">{formatDate(leave.appliedOn)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{leave.type}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">
                      {formatDate(leave.startDate)} <span className="text-slate-300 mx-1">→</span> {formatDate(leave.endDate)}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate" title={leave.reason}>{leave.reason}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        {leave.status === 'APPROVED' && <CheckCircle size={14} className="text-green-600" />}
                        {leave.status === 'REJECTED' && <XCircle size={14} className="text-red-600" />}
                        {leave.status === 'PENDING' && <AlertCircle size={14} className="text-amber-600" />}
                        <span className={`text-xs font-medium ${
                          leave.status === 'APPROVED' ? 'text-green-700' :
                          leave.status === 'REJECTED' ? 'text-red-700' : 'text-amber-700'
                        }`}>
                          {leave.status}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
                {leaves.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      <FileText className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                      No leave requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default EmployeeProfile;