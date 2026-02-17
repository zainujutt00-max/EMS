import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Mail, Lock, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const PasswordResetRequest = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
      const response = await fetch(`${API_BASE}/api/auth/password-reset/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit password reset request');
      }

      setSuccess(true);
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-slate-100"
      >
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Lock size={24} className="text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Request Password Reset</h2>
          </div>
          <p className="text-slate-600 text-sm">
            Forgot your password? Submit a request to your administrator. They will review and reset your password.
          </p>
        </div>

        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} className="text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Request Submitted!</h3>
            <p className="text-slate-600 text-sm mb-6">
              Your password reset request has been sent to the administrator. You will be notified once it's processed.
            </p>
            <Link to="/login">
              <Button variant="outline">Back to Login</Button>
            </Link>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail size={18} />}
              placeholder="your.email@company.com"
            />

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Message to Administrator
              </label>
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Please explain why you need a password reset..."
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
                rows={4}
              />
              <p className="text-xs text-slate-500 mt-1">
                Provide details about your account and why you need a password reset.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 flex items-center gap-2">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Link to="/login" className="flex-1">
                <Button type="button" variant="outline" className="w-full">
                  <ArrowLeft size={18} className="mr-2" />
                  Back
                </Button>
              </Link>
              <Button type="submit" className="flex-1" isLoading={loading}>
                Submit Request
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-700">
              <p className="font-semibold mb-1">Note:</p>
              <p>Only employees can request password resets. Admin accounts must contact the system administrator directly.</p>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default PasswordResetRequest;
