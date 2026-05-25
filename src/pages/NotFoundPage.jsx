import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ShieldAlert } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const NotFoundPage = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="relative">
        <div className="absolute inset-0 bg-red-500/10 rounded-full blur-2xl animate-pulse" />
        <AlertCircle size={72} className="text-red-500 relative z-10 animate-bounce" />
      </div>
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold font-mono text-red-500">404 - OVERRIDE ERROR</h1>
        <p className={`text-sm font-mono max-w-md ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          The request address coordinates do not match any known files inside the bio-intelligence main database partition.
        </p>
      </div>
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 px-5 py-2.5 rounded bg-cyber-primary hover:bg-cyan-400 text-white font-mono text-xs font-bold transition-all shadow-glow-cyan/20"
      >
        <ArrowLeft size={14} /> RESTORE SYSTEM SHIELD
      </button>
    </div>
  );
};

export default NotFoundPage;
