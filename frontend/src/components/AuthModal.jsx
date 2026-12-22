import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, LogIn, UserPlus, User, Mail, Lock, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthModal({ isOpen, onClose, showToast }) {
  const { login, register, loginWithDemo } = useAuth();
  const [activeTab, setActiveTab] = useState('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('Please enter email and password');
      return;
    }
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      showToast('Signed in successfully!', 'success');
      onClose();
    } else {
      setErrorMsg(result.error);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName || !email || !password) {
      setErrorMsg('Please fill all fields');
      return;
    }
    setLoading(true);
    const result = await register(fullName, email, password);
    setLoading(false);
    if (result.success) {
      showToast('Account registered and signed in!', 'success');
      onClose();
    } else {
      setErrorMsg(result.error);
    }
  };

  const handleQuickDemo = async (role, demoEmail, demoName) => {
    setErrorMsg('');
    setLoading(true);
    const result = await loginWithDemo(role);
    setLoading(false);
    if (result?.success) {
      showToast(`Signed in as ${result.user?.fullName || demoName} (${role})`, 'success');
      onClose();
    } else {
      setErrorMsg(result?.error || `Could not sign in as ${demoEmail}. Ensure backend is running.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        className="chrome-panel relative w-full max-w-md rounded-3xl z-10 overflow-hidden text-slate-900 dark:text-white"
      >
        {/* Header & Tabs */}
        <div className="p-5 sm:p-6 border-b border-slate-200/70 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl chrome-logo-bezel p-[2px] overflow-hidden shrink-0">
                <img
                  src="/logo.png"
                  alt="PublicVoice NewIndia"
                  className="w-full h-full object-cover rounded-[9px]"
                />
              </div>
              <div>
                <h2 className="text-base font-extrabold tracking-tight leading-tight">Public Voice Portal</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Civic accountability sign-in</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          <div className="chrome-segmented flex p-1 rounded-xl h-10">
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
              className={`flex-1 h-8 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setErrorMsg(''); }}
              className={`flex-1 h-8 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="chrome-btn-primary w-full h-10 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-2 disabled:opacity-50 mt-1 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                <span>Sign In</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Chandra"
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="chrome-btn-primary w-full h-10 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-2 disabled:opacity-50 mt-1 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                <span>Create Citizen Account</span>
              </button>
            </form>
          )}

          {/* Quick Demo Logins */}
          <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2.5">
            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">
              1-Click Demo Accounts (password123)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { role: 'CITIZEN', label: 'Citizen', sub: 'Report', email: 'citizen@newindia.gov.in', name: 'Aarav Sharma', cls: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300' },
                { role: 'OFFICER', label: 'Officer', sub: 'Resolve', email: 'officer.pwd@newindia.gov.in', name: 'Rajesh Verma', cls: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300' },
                { role: 'VERIFIER', label: 'Verifier', sub: 'Verify', email: 'verifier.zone1@newindia.gov.in', name: 'Kavita Singh', cls: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300' },
                { role: 'COMMUNITY', label: 'Community', sub: 'Adopt', email: 'community@newindia.gov.in', name: 'Green Odisha', cls: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300' },
              ].map((d) => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => handleQuickDemo(d.role, d.email, d.name)}
                  className={`py-2 px-2 rounded-xl border text-center hover:brightness-95 dark:hover:brightness-110 transition-all cursor-pointer ${d.cls}`}
                >
                  <div className="text-[11px] font-bold leading-tight">{d.label}</div>
                  <div className="text-[10px] opacity-75 mt-0.5">{d.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
