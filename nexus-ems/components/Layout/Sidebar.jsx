import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  CalendarCheck, 
  FileText, 
  Clock,
  LogOut,
  Settings,
  Banknote,
  ChevronRight,
  ClipboardList,
  CheckSquare,
  X,
  Wallet
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  
  const adminLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/employees', icon: Users, label: 'Employees' },
    { to: '/admin/departments', icon: Building2, label: 'Departments' },
    { to: '/admin/attendance', icon: Clock, label: 'Attendance' },
    { to: '/admin/tasks', icon: ClipboardList, label: 'Task Management' },
    { to: '/admin/leaves', icon: FileText, label: 'Leave Requests' },
    { to: '/admin/salary', icon: Banknote, label: 'Salary' },
    { to: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  const employeeLinks = [
    { to: '/employee', icon: LayoutDashboard, label: 'My Dashboard' },
    { to: '/employee/tasks', icon: CheckSquare, label: 'My Tasks' },
    { to: '/employee/attendance', icon: Clock, label: 'My Attendance' },
    { to: '/employee/leaves', icon: CalendarCheck, label: 'My Leaves' },
    { to: '/employee/earnings', icon: Wallet, label: 'My Earnings' },
  ];

  const links = user?.role === Role.ADMIN ? adminLinks : employeeLinks;

  // Sidebar Content Component
  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-slate-900 text-white relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-slate-900 to-slate-950 z-0"></div>
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl z-0"></div>
      
      {/* Header */}
      <div className="relative z-10 flex h-20 items-center justify-between px-6 border-b border-slate-800/50 backdrop-blur-sm shrink-0">
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-primary-500 to-primary-400 flex items-center justify-center shadow-lg shadow-primary-500/20 mr-3">
             <span className="font-bold text-white text-lg">N</span>
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">Nexus</span>
            <span className="text-lg font-light text-slate-400 ml-1">EMS</span>
          </div>
        </div>
        {/* Mobile Close Button */}
        {onClose && (
          <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        )}
      </div>
      
      {/* Navigation */}
      <nav className="relative z-10 flex-1 space-y-1.5 px-4 py-6 overflow-y-auto custom-scrollbar">
        <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Menu</p>
        {links.map((link) => {
          const isActive = location.pathname === link.to;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => onClose && onClose()}
              end={link.to === '/admin' || link.to === '/employee'}
              className={({ isActive }) =>
                `group relative flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-primary-600 to-primary-600 rounded-xl opacity-20"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary-500 rounded-r-full shadow-[0_0_10px_rgba(20,184,166,0.5)]"></div>
                  )}
                  
                  <link.icon className={`mr-3 h-5 w-5 transition-colors ${isActive ? 'text-primary-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                  <span className="relative z-10">{link.label}</span>
                  {isActive && <ChevronRight size={16} className="ml-auto text-primary-500 opacity-80" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="relative z-10 border-t border-slate-800/50 bg-slate-900/50 p-4 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3 mb-4 p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold shadow-inner ring-2 ring-slate-800 shrink-0">
            {user?.firstName.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-slate-400 capitalize truncate">{user?.role.toLowerCase()}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-red-400 bg-red-400/10 hover:bg-red-400/20 hover:text-red-300 transition-all"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-screen w-72 flex-col shadow-2xl z-20">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar Overlay & Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 w-72 z-50 md:hidden shadow-2xl"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;