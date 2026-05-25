import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldAlert, Eye, EyeOff, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const LoginPage = () => {
  const { login, register } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        navigate('/');
      } else {
        await register(form.name, form.email, form.password, form.role);
        setIsLogin(true);
        setError('');
        alert('Registration successful! Please log in.');
      }
    } catch (err) {
      setError(err?.response?.data?.detail || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full px-4 py-3 rounded-lg text-sm border outline-none transition-all focus:ring-2
    ${isDark
      ? 'bg-cyber-cardLight border-cyber-border text-slate-200 placeholder-slate-500 focus:border-cyber-primary focus:ring-cyber-primary/20'
      : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-cyber-secondary focus:ring-cyber-secondary/20'}`;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-primary/5 rounded-full blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-accent/5 rounded-full blur-3xl animate-pulse pointer-events-none" style={{ animationDelay: '1s' }} />
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`w-full max-w-md rounded-2xl border p-8 relative z-10
          ${isDark ? 'bg-cyber-card/90 border-cyber-border shadow-glow-cyan/5' : 'bg-white/90 border-slate-200 shadow-xl'}`}
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyber-primary to-cyber-accent flex items-center justify-center mb-3 shadow-glow-cyan/30">
            <ShieldAlert size={28} className="text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            BIO-MONITOR ACCESS
          </h1>
          <p className={`text-xs mt-1 font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            GLOBAL PANDEMIC INTELLIGENCE SYSTEM
          </p>
        </div>

        {/* Toggle */}
        <div className={`flex rounded-lg p-1 mb-6 ${isDark ? 'bg-cyber-cardLight' : 'bg-slate-100'}`}>
          {[{ label: 'Login', val: true }, { label: 'Register', val: false }].map(({ label, val }) => (
            <button
              key={label}
              onClick={() => { setIsLogin(val); setError(''); }}
              className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${
                isLogin === val
                  ? 'bg-cyber-primary text-white shadow-glow-cyan/20'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs mb-4">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              className={inputClass}
              type="text"
              placeholder="Full Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
            />
          )}
          <input
            className={inputClass}
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />
          <div className="relative">
            <input
              className={inputClass}
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className={`absolute right-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {!isLogin && (
            <select
              className={inputClass}
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
            >
              <option value="user">Standard User</option>
              <option value="admin">Administrator</option>
            </select>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-cyber-primary to-cyber-secondary hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm transition-all shadow-glow-cyan/20 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : isLogin ? (
              <><LogIn size={16} /> Access Terminal</>
            ) : (
              <><UserPlus size={16} /> Create Account</>
            )}
          </button>
        </form>

        {/* Demo credentials */}
        <div className={`mt-6 p-3 rounded-lg border text-xs ${isDark ? 'border-cyber-border bg-cyber-cardLight/50 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>
          <p className="font-semibold mb-1 font-mono">Demo Credentials:</p>
          <p>Admin: <span className="text-cyber-primary">admin@pandemic.gov</span> / <span className="text-cyber-primary">admin123</span></p>
          <p>User:  <span className="text-cyber-primary">user@pandemic.gov</span> / <span className="text-cyber-primary">user123</span></p>
        </div>

        <p className={`text-center text-xs mt-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          <Link to="/" className="hover:text-cyber-primary transition-colors">← Back to Home</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;
