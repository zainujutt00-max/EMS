import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { DollarSign, Clock, TrendingUp, Calendar, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const MyEarnings = () => {
  const { user } = useAuth();
  const [earnings, setEarnings] = useState([]);
  const [summary, setSummary] = useState({
    totalEarned: 0,
    totalWorkHours: 0,
    totalOvertimeHours: 0,
    totalOvertimePay: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, approved, paid

  useEffect(() => {
    if (user) {
      loadEarnings();
    }
  }, [user, filter]);

  const loadEarnings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('nexus_auth_token') || localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filter !== 'all') {
        params.append('status', filter.toUpperCase());
      }
      
      const response = await fetch(`/api/daily-salary/my?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setEarnings(data.data || []);
        setSummary(data.summary || {
          totalEarned: 0,
          totalWorkHours: 0,
          totalOvertimeHours: 0,
          totalOvertimePay: 0
        });
      } else {
        throw new Error('Failed to load earnings');
      }
    } catch (err) {
      console.error('Error loading earnings:', err);
      setError('Failed to load earnings data');
      setEarnings([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'PENDING': return 'text-yellow-600 bg-yellow-50';
      case 'APPROVED': return 'text-blue-600 bg-blue-50';
      case 'PAID': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'PENDING': return <Clock size={16} />;
      case 'APPROVED': return <CheckCircle size={16} />;
      case 'PAID': return <DollarSign size={16} />;
      default: return <AlertCircle size={16} />;
    }
  };

  const StatCard = ({ icon: Icon, label, value, color, subtitle }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 shadow-sm border border-slate-200"
    >
      <div className="flex items-center justify-between mb-2">
        <div className={`rounded-xl p-3 ${color} bg-opacity-10`}>
          <Icon className={`h-6 w-6 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
      <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </motion.div>
  );

  if (loading && earnings.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <DollarSign className="h-12 w-12 text-primary-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading earnings data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Earnings</h1>
        <p className="text-slate-500 mt-1">Track your daily earnings and work hours</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={DollarSign} 
          label="Total Earned" 
          value={formatCurrency(summary.totalEarned || 0)} 
          color="bg-green-500"
          subtitle="All time earnings"
        />
        <StatCard 
          icon={Clock} 
          label="Total Work Hours" 
          value={`${(summary.totalWorkHours || 0).toFixed(1)}h`} 
          color="bg-blue-500"
          subtitle="Regular hours worked"
        />
        <StatCard 
          icon={TrendingUp} 
          label="Overtime Hours" 
          value={`${(summary.totalOvertimeHours || 0).toFixed(1)}h`} 
          color="bg-orange-500"
          subtitle="Extra hours worked"
        />
        <StatCard 
          icon={DollarSign} 
          label="Overtime Pay" 
          value={formatCurrency(summary.totalOvertimePay || 0)} 
          color="bg-purple-500"
          subtitle="1.5x hourly rate"
        />
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'pending'
              ? 'bg-yellow-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilter('approved')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'approved'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setFilter('paid')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'paid'
              ? 'bg-green-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Paid
        </button>
      </div>

      {/* Earnings Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Work Hours</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Base Pay</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Overtime</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total Earned</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {earnings.map((record) => (
                <tr key={record._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Calendar size={14} className="mr-2 text-slate-400" />
                      <span className="text-sm font-medium text-slate-900">
                        {formatDate(record.date)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    <div className="flex flex-col">
                      <span className="font-medium">{record.workHours.toFixed(1)}h</span>
                      {record.overtimeHours > 0 && (
                        <span className="text-xs text-orange-600">
                          +{record.overtimeHours.toFixed(1)}h OT
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                    {formatCurrency(record.baseDailySalary)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-orange-600 font-medium">
                    {record.overtimePay > 0 ? formatCurrency(record.overtimePay) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-bold">
                    {formatCurrency(record.totalEarned)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full ${getStatusColor(record.status)}`}>
                      {getStatusIcon(record.status)}
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
              {earnings.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="h-8 w-8 text-slate-300 mb-2" />
                      <p>No earnings records found.</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Complete your work day to see earnings here
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">How earnings are calculated:</p>
            <ul className="list-disc list-inside space-y-1 text-blue-700">
              <li>Base pay: Your annual salary ÷ 12 months ÷ 22 working days</li>
              <li>Regular hours: Up to 8 hours per day at base rate</li>
              <li>Overtime: Hours beyond 8 per day at 1.5x hourly rate</li>
              <li>Earnings are calculated automatically when you clock out</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyEarnings;
