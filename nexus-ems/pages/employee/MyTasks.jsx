import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../services/mockData';
import { TaskStatus, TaskPriority } from '../../types';
import { formatDate } from '../../utils/helpers';
import { CheckCircle2, Circle, Clock, AlertTriangle, Calendar, Filter, PlayCircle, RotateCcw, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MyTasks = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = () => {
    if (!user) return;
    const allTasks = db.tasks.getAll();
    const myTasks = allTasks
      .filter((t) => t.assignedTo === user._id)
      .sort((a, b) => {
         // Sort by status (Pending first), then priority, then due date
         if (a.status === TaskStatus.COMPLETED && b.status !== TaskStatus.COMPLETED) return 1;
         if (a.status !== TaskStatus.COMPLETED && b.status === TaskStatus.COMPLETED) return -1;
         return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    setTasks(myTasks);
  };

  const updateStatus = (task, newStatus) => {
      const updated = { ...task, status: newStatus };
      db.tasks.save(updated);
      loadData();
  };

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case TaskPriority.HIGH: return <span className="bg-red-50 text-red-700 border border-red-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase">High</span>;
      case TaskPriority.MEDIUM: return <span className="bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Med</span>;
      case TaskPriority.LOW: return <span className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Low</span>;
    }
  };

  const isOverdue = (dateStr, status) => {
    if (status === TaskStatus.COMPLETED) return false;
    const due = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    return due < today;
  };

  const filteredTasks = statusFilter === 'ALL' ? tasks : tasks.filter(t => t.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
           <p className="text-slate-500 mt-1">Keep track of your daily assignments and progress.</p>
        </div>
        
        {/* Filter Tabs */}
        <div className="flex p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
            <button 
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${statusFilter === 'ALL' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
                All
            </button>
            <button 
                onClick={() => setStatusFilter(TaskStatus.PENDING)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${statusFilter === TaskStatus.PENDING ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
                Pending
            </button>
            <button 
                onClick={() => setStatusFilter(TaskStatus.IN_PROGRESS)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${statusFilter === TaskStatus.IN_PROGRESS ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
                In Progress
            </button>
            <button 
                onClick={() => setStatusFilter(TaskStatus.COMPLETED)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${statusFilter === TaskStatus.COMPLETED ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
                Completed
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
            {filteredTasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                    <motion.div 
                        key={task._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`bg-white rounded-xl p-5 border shadow-sm transition-all hover:shadow-md relative overflow-hidden group
                            ${task.status === TaskStatus.COMPLETED ? 'border-emerald-100 opacity-75' : 
                              overdue ? 'border-red-200 bg-red-50/10' : 'border-slate-200'}
                        `}
                    >
                        {/* Left Border Accent based on priority */}
                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                            task.priority === TaskPriority.HIGH ? 'bg-red-500' : 
                            task.priority === TaskPriority.MEDIUM ? 'bg-amber-500' : 'bg-blue-500'
                        }`}></div>

                        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between pl-3">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className={`text-lg font-bold ${task.status === TaskStatus.COMPLETED ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                                        {task.title}
                                    </h3>
                                    {getPriorityBadge(task.priority)}
                                </div>
                                <p className="text-slate-500 text-sm mb-3">{task.description}</p>
                                
                                <div className="flex items-center gap-4 text-xs font-medium">
                                    <span className={`flex items-center gap-1.5 px-2 py-1 rounded ${
                                        overdue ? 'bg-red-100 text-red-700' : 'bg-slate-50 text-slate-500'
                                    }`}>
                                        <Calendar size={12} /> 
                                        {overdue ? 'Overdue: ' : 'Due: '} {formatDate(task.dueDate)}
                                        {overdue && <AlertCircle size={12} />}
                                    </span>
                                    {task.assignedBy && (
                                        <span className="text-slate-400">Assigned by Admin</span>
                                    )}
                                </div>
                            </div>

                            {/* Status Actions */}
                            <div className="flex items-center gap-2 shrink-0">
                                {task.status !== TaskStatus.COMPLETED ? (
                                    <>
                                        {task.status === TaskStatus.PENDING && (
                                            <button 
                                                onClick={() => updateStatus(task, TaskStatus.IN_PROGRESS)}
                                                className="flex items-center gap-2 px-4 py-2 bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 font-medium text-sm transition-colors"
                                            >
                                                <PlayCircle size={16} /> Mark In Progress
                                            </button>
                                        )}
                                        {task.status === TaskStatus.IN_PROGRESS && (
                                            <span className="flex items-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold border border-indigo-100 mr-2">
                                                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div> In Progress
                                            </span>
                                        )}
                                        <button 
                                            onClick={() => updateStatus(task, TaskStatus.COMPLETED)}
                                            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-medium text-sm shadow-lg shadow-slate-900/20 transition-all hover:-translate-y-0.5"
                                        >
                                            <CheckCircle2 size={16} /> Mark Done
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">
                                        <CheckCircle2 size={18} />
                                        <span className="font-bold text-sm">Completed</span>
                                        <button 
                                            onClick={() => updateStatus(task, TaskStatus.IN_PROGRESS)}
                                            className="text-xs flex items-center gap-1 font-medium ml-2 text-emerald-600 hover:text-emerald-800 hover:underline"
                                        >
                                            <RotateCcw size={12} /> Mark In Progress
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                );
            })}
            
            {filteredTasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle2 size={32} className="text-slate-300" />
                    </div>
                    <p className="text-slate-500 font-medium">No tasks found in this category.</p>
                </div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MyTasks;