import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck, LogIn, Lock, Mail, AlertCircle,
  Eye, EyeOff, CheckCircle,
} from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [activeDemo, setActiveDemo] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setFormError('');
    if (!email || !password) {
      setFormError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'receptionist') navigate('/receptionist/dashboard');
      else navigate('/employee/dashboard');
    } catch (err) {
      setFormError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
      setActiveDemo(null);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword, label) => {
    setFormError('');
    setActiveDemo(label);
    setEmail(demoEmail);
    setPassword(demoPassword);

    setLoading(true);
    try {
      const user = await login(demoEmail, demoPassword);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'receptionist') navigate('/receptionist/dashboard');
      else navigate('/employee/dashboard');
    } catch (err) {
      setFormError(err.message || 'Demo login failed. Is the backend server running?');
    } finally {
      setLoading(false);
      setActiveDemo(null);
    }
  };

  const demoAccounts = [
    {
      label: 'Admin',
      email: 'admin@example.com',
      password: 'Admin@123',
      color: 'purple',
      border: 'border-purple-500/30',
      bg: 'bg-purple-500/10',
      hoverBg: 'hover:bg-purple-500/25',
      text: 'text-purple-300',
      ring: 'ring-purple-500/50',
    },
    {
      label: 'Receptionist',
      email: 'receptionist@example.com',
      password: 'Receptionist@123',
      color: 'blue',
      border: 'border-blue-500/30',
      bg: 'bg-blue-500/10',
      hoverBg: 'hover:bg-blue-500/25',
      text: 'text-blue-300',
      ring: 'ring-blue-500/50',
    },
    {
      label: 'Employee',
      email: 'employee@example.com',
      password: 'Employee@123',
      color: 'emerald',
      border: 'border-emerald-500/30',
      bg: 'bg-emerald-500/10',
      hoverBg: 'hover:bg-emerald-500/25',
      text: 'text-emerald-300',
      ring: 'ring-emerald-500/50',
    },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl backdrop-blur-xl">

        {/* Header */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
            Visitor Pass Management
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Sign in to access your role dashboard
          </p>
        </div>

        {/* Demo Quick Login Buttons */}
        <div className="rounded-2xl border border-slate-700/60 bg-slate-950/60 p-3">
          <p className="mb-2.5 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
            ⚡ Quick Demo Accounts
          </p>
          <div className="grid grid-cols-3 gap-2">
            {demoAccounts.map((acc) => (
              <button
                key={acc.label}
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin(acc.email, acc.password, acc.label)}
                className={`
                  relative flex flex-col items-center gap-1 rounded-xl border py-2 px-1
                  text-xs font-semibold transition-all duration-200
                  ${acc.border} ${acc.bg} ${acc.hoverBg} ${acc.text}
                  disabled:opacity-50 disabled:cursor-not-allowed
                  ${activeDemo === acc.label ? `ring-2 ${acc.ring}` : ''}
                `}
              >
                {activeDemo === acc.label && loading ? (
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <CheckCircle className="h-3.5 w-3.5 opacity-70" />
                )}
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-800" />
          <span className="text-xs text-slate-500">or sign in manually</span>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        {/* Error */}
        {formError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        {/* Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-4 w-4 text-slate-500" />
              </div>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
              />
            </div>
          </div>

          {/* Password with Eye Toggle */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Password
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-4 w-4 text-slate-500" />
              </div>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-11 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
              />
              {/* Eye Toggle Button */}
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-indigo-400 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Password strength hint when typing */}
            {password.length > 0 && (
              <p className={`mt-1.5 text-xs ${password.length >= 6 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {password.length >= 6 ? '✓ Password looks good' : '⚠ Password too short'}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            id="sign-in-btn"
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign In to Dashboard
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
