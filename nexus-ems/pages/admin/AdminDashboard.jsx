import React, { useEffect, useState } from 'react';
import { db } from '../../services/mockData';
import { Users, Building2, UserCheck, AlertCircle, TrendingUp, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { motion, useSpring, useTransform } from 'framer-motion';

// CountUp Component for animation
const CountUp = ({ value }) => {
  const spring = useSpring(0, { mass: 0.8, stiffness: 75, damping: 15 });
  const display = useTransform(spring, (current) => Math.round(current));

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span>{display}</motion.span>;
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepts: 0,
    presentToday: 0,
    pendingLeaves: 0
  });

  const [deptData, setDeptData] = useState([]);

  useEffect(() => {
    const users = db.users.getAll();
    const depts = db.departments.getAll();
    const attendance = db.attendance.getAll();
    const leaves = db.leaves.getAll();

    const today = new Date().toISOString().split('T')[0];
    const present = attendance.filter((a) => a.date === today && a.status === 'PRESENT').length;
    const pending = leaves.filter((l) => l.status === 'PENDING').length;

    setStats({
      totalEmployees: users.filter((u) => u.role !== 'ADMIN').length,
      totalDepts: depts.length,
      presentToday: present,
      pendingLeaves: pending
    });

    const deptCounts = depts.map((dept) => ({
      name: dept.name,
      value: users.filter((u) => u.departmentId === dept._id).length
    }));
    setDeptData(deptCounts);

  }, []);

  const COLORS = ['#14b8a6', '#6366f1', '#f59e0b', '#ec4899'];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const StatCard = ({ icon: Icon, label, value, color, trend }) => (
    <motion.div 
      variants={item}
      whileHover={{ y: -5, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.1)" }}
      className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 relative overflow-hidden group transition-all duration-300"
    >
      <div className={`absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500 ${color.replace('bg-', 'text-')}`}>
        <Icon size={100} />
      </div>
      
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
          <h3 className="text-3xl font-bold text-slate-900">
            <CountUp value={value} />
          </h3>
        </div>
        <div className={`rounded-xl p-3 ${color} bg-opacity-10 text-white shadow-sm ring-1 ring-inset ring-black/5`}>
          <Icon className={`h-6 w-6 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center text-sm font-medium text-emerald-600 bg-emerald-50 w-fit px-2 py-1 rounded-full">
           <TrendingUp size={14} className="mr-1" />
           <span>+12%</span>
        </div>
      )}
    </motion.div>
  );

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 mt-1">Welcome back, Admin. Here's what's happening today.</p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="text-sm text-slate-500 font-medium bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm"
        >
           {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </motion.div>
      </div>
      
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatCard icon={Users} label="Total Employees" value={stats.totalEmployees} color="bg-blue-500" trend={true} />
        <StatCard icon={Building2} label="Departments" value={stats.totalDepts} color="bg-indigo-500" />
        <StatCard icon={UserCheck} label="Present Today" value={stats.presentToday} color="bg-emerald-500" />
        <StatCard icon={AlertCircle} label="Pending Leaves" value={stats.pendingLeaves} color="bg-amber-500" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Attendance Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900">Attendance Overview</h3>
            <button className="text-sm text-primary-600 font-medium hover:underline flex items-center bg-primary-50 px-3 py-1.5 rounded-lg transition-colors hover:bg-primary-100">
              View Report <ArrowUpRight size={16} className="ml-1" />
            </button>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { day: 'Mon', present: 12 },
                  { day: 'Tue', present: 14 },
                  { day: 'Wed', present: 13 },
                  { day: 'Thu', present: 15 },
                  { day: 'Fri', present: 11 },
                ]}
                barSize={32}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                />
                <Bar 
                  dataKey="present" 
                  fill="#14b8a6" 
                  radius={[6, 6, 0, 0]}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Department Distribution */}
        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.5 }}
           className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100"
        >
          <h3 className="text-lg font-bold text-slate-900 mb-6">Department Distribution</h3>
          <div className="h-72">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deptData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  cornerRadius={6}
                >
                  {deptData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                      strokeWidth={0}
                    />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 flex-wrap mt-2">
            {deptData.map((entry, index) => (
              <div key={index} className="flex items-center text-xs font-medium text-slate-600 bg-slate-50 px-2 py-1 rounded-md">
                <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                {entry.name}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;