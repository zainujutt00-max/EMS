import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db, backend } from '../../services/mockData';
import { LeaveStatus } from '../../types';
import Button from '../../components/ui/Button';
import { Clock, Calendar, DollarSign, Briefcase, FileDown } from 'lucide-react';
import { formatTime, formatCurrency } from '../../utils/helpers';
import { generateMonthlyReport } from '../../utils/reportGenerator';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [todayRecord, setTodayRecord] = useState(null);
  const [stats, setStats] = useState({
    leavesApproved: 0,
    daysPresent: 0,
    estimatedPay: 0
  });
  
  // Data for Report
  const [reportData, setReportData] = useState({ attendance: [], leaves: [], salary: undefined });

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    
    try {
      // Try to get today's attendance from backend
      const todayResponse = await backend.getTodayAttendance();
      setTodayRecord(todayResponse.data || null);
      
      // Get all my attendance records
      const attendanceResponse = await backend.getMyAttendance({});
      const myAttendance = attendanceResponse.data || [];
      
      // Get leaves
      const leaves = db.leaves.getAll().filter((l) => l.userId === user._id || l.userId === user.id);
      const approvedLeaves = leaves.filter((l) => l.status === LeaveStatus.APPROVED);

      // Get salary
      const allSalaries = db.salaries.getAll();
      const mySalary = allSalaries.find((s) => s.userId === user._id || s.userId === user.id);
      
      // Calculate stats
      const daysPresent = myAttendance.filter((a) => a.status === 'PRESENT').length;
      const monthlySalary = user.salary / 12;
      const dailyRate = monthlySalary / 22;
      
      setStats({
        daysPresent,
        leavesApproved: approvedLeaves.length,
        estimatedPay: dailyRate * daysPresent
      });

      setReportData({
        attendance: myAttendance,
        leaves: leaves,
        salary: mySalary
      });
    } catch (error) {
      console.error('Error loading data:', error);
      // Fallback to localStorage
      const allAttendance = db.attendance.getAll();
      const myAttendance = allAttendance.filter((a) => a.userId === user._id || a.userId === user.id);
      const todayStr = new Date().toISOString().split('T')[0];
      const today = myAttendance.find((a) => a.date === todayStr);
      
      setTodayRecord(today || null);

      const leaves = db.leaves.getAll().filter((l) => l.userId === user._id || l.userId === user.id);
      const approvedLeaves = leaves.filter((l) => l.status === LeaveStatus.APPROVED);

      const allSalaries = db.salaries.getAll();
      const mySalary = allSalaries.find((s) => s.userId === user._id || s.userId === user.id);
      
      const daysPresent = myAttendance.filter((a) => a.status === 'PRESENT').length;
      const monthlySalary = user.salary / 12;
      const dailyRate = monthlySalary / 22;
      
      setStats({
        daysPresent,
        leavesApproved: approvedLeaves.length,
        estimatedPay: dailyRate * daysPresent
      });

      setReportData({
        attendance: myAttendance,
        leaves: leaves,
        salary: mySalary
      });
    }
  };

  const handleClockIn = async () => {
    if (!user) return;
    
    try {
      await backend.clockIn();
      loadData();
    } catch (error) {
      console.error('Error clocking in:', error);
      alert(error.message || 'Failed to clock in');
    }
  };

  const handleClockOut = async () => {
    if (!todayRecord) return;
    
    try {
      await backend.clockOut(todayRecord._id || todayRecord.id);
      loadData();
    } catch (error) {
      console.error('Error clocking out:', error);
      alert(error.message || 'Failed to clock out');
    }
  };

  const handleDownloadReport = () => {
    if (user) {
      generateMonthlyReport(user, reportData.attendance, reportData.leaves, reportData.salary);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.firstName}!</h1>
          <p className="text-gray-500">{user?.designation}</p>
        </div>
        <div className="text-right flex gap-3 items-center">
          <div className="hidden sm:block">
            <p className="text-sm text-gray-500">Today is</p>
            <p className="text-lg font-medium">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <Button onClick={handleDownloadReport} variant="outline" className="ml-2">
            <FileDown size={18} className="mr-2" /> Report
          </Button>
        </div>
      </div>

      {/* Clock In/Out Section */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-primary-50 rounded-full text-primary-600">
            <Clock size={32} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Attendance Action</h3>
            <p className="text-sm text-gray-500">
              {todayRecord?.clockIn 
                ? `Clocked in at ${formatTime(todayRecord.clockIn)}` 
                : 'You have not clocked in today'}
            </p>
            {todayRecord?.clockOut && (
               <p className="text-sm text-gray-500">Clocked out at {formatTime(todayRecord.clockOut)}</p>
            )}
          </div>
        </div>
        <div>
          {!todayRecord ? (
             <Button size="lg" onClick={handleClockIn} className="w-40">Clock In</Button>
          ) : !todayRecord.clockOut ? (
             <Button size="lg" variant="danger" onClick={handleClockOut} className="w-40">Clock Out</Button>
          ) : (
            <Button size="lg" variant="secondary" disabled className="w-40">Day Complete</Button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-2">
            <Calendar className="text-indigo-500" />
            <span className="text-gray-600 font-medium">Days Present (Month)</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.daysPresent}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-2">
             <Briefcase className="text-amber-500" />
            <span className="text-gray-600 font-medium">Approved Leaves</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.leavesApproved}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-2">
            <DollarSign className="text-green-500" />
            <span className="text-gray-600 font-medium">Est. Pay (Month)</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.estimatedPay)}</p>
          <p className="text-xs text-gray-400 mt-1">Based on base salary & attendance</p>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;