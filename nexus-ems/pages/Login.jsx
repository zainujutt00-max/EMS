import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { ShieldCheck, ArrowRight, Lock, Mail, CheckCircle2 } from 'lucide-react';
import { Role } from '../types';
import { motion } from 'framer-motion';
import { containerVariants, itemVariants, logoVariants, shakeVariants } from '../utils/animations';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === Role.ADMIN) {
        navigate('/admin');
      } else {
        navigate('/employee');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      if (!res.success) {
        setError(res.message || 'Invalid credentials.');
      }
    } catch (err) {
      setError('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 relative selection:bg-primary-100 selection:text-primary-900 overflow-x-hidden">
      
      {/* Abstract Background Shapes (Subtle) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-gradient-to-b from-primary-100/50 to-transparent rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] bg-gradient-to-t from-indigo-100/50 to-transparent rounded-full blur-3xl -translate-x-1/3 translate-y-1/3" />
      </div>

      <div className="w-full max-w-7xl mx-auto flex items-center justify-center p-4 lg:p-8 relative z-10 min-h-screen">
        <div className="w-full grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side - Brand Narrative */}
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="hidden lg:flex flex-col justify-center space-y-8"
          >
            <motion.div variants={logoVariants} className="w-16 h-16 bg-gradient-to-br from-primary-600 to-teal-800 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-900/10">
              <ShieldCheck size={32} className="text-white" />
            </motion.div>
            
            <motion.div variants={itemVariants} className="space-y-4">
              <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 leading-tight tracking-tight">
                Enterprise Grade <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">
                  Workforce Management
                </span>
              </h1>
              <p className="text-lg text-slate-600 max-w-md leading-relaxed">
                Streamline attendance, payroll, and leave management with precision and security.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="flex gap-4">
               {[
                 { label: 'SOC2 Compliant', icon: Lock },
                 { label: '99.9% Uptime', icon: CheckCircle2 },
               ].map((item, idx) => (
                 <div 
                    key={idx}
                    className="flex items-center gap-3 bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white shadow-sm"
                 >
                    <div className="p-2 bg-primary-50 text-primary-700 rounded-lg">
                      <item.icon size={18} />
                    </div>
                    <span className="font-semibold text-slate-700 text-sm">{item.label}</span>
                 </div>
               ))}
            </motion.div>
          </motion.div>

          {/* Right Side - Login Form */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex justify-center w-full"
          >
            <div className="w-full max-w-[420px] bg-white p-8 sm:p-10 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 relative mx-auto">
              
              <div className="mb-8">
                <div className="inline-flex lg:hidden items-center justify-center w-10 h-10 bg-primary-100 rounded-lg mb-4 text-primary-700">
                  <ShieldCheck size={20} />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Sign in to Nexus</h2>
                <p className="text-slate-500 mt-2 text-sm">Please enter your company credentials.</p>
              </div>

              <motion.form 
                onSubmit={handleSubmit} 
                className="space-y-6"
                animate={error ? "error" : "idle"}
                variants={shakeVariants}
              >
                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-5">
                  <motion.div variants={itemVariants}>
                    <Input 
                      label="Email Address"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      icon={<Mail size={18} />}
                    />
                  </motion.div>
                  
                  <motion.div variants={itemVariants}>
                    <Input 
                      label="Password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      icon={<Lock size={18} />}
                    />
                    <div className="flex justify-end mt-1">
                      <Link to="/password-reset-request" className="text-xs font-medium text-slate-500 hover:text-primary-600 transition-colors">
                        Forgot Password?
                      </Link>
                    </div>
                  </motion.div>

                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 flex items-center gap-2"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></div>
                      {error}
                    </motion.div>
                  )}

                  <motion.div variants={itemVariants}>
                    <Button 
                      type="submit" 
                      className="w-full py-3 text-base shadow-lg shadow-primary-500/20" 
                      size="lg" 
                      isLoading={loading}
                    >
                      Sign In <ArrowRight size={18} className="ml-2" />
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.form>

            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;