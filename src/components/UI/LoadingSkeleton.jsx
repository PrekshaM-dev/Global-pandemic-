import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const LoadingSkeleton = ({ rows = 3, type = 'card' }) => {
  const { isDark } = useTheme();
  const base = isDark ? 'bg-slate-700/50' : 'bg-slate-200';

  if (type === 'table') {
    return (
      <div className="space-y-2 animate-pulse">
        {Array(rows).fill(0).map((_, i) => (
          <div key={i} className={`h-12 rounded-lg ${base}`} />
        ))}
      </div>
    );
  }

  if (type === 'stat') {
    return (
      <div className={`rounded-xl border p-5 animate-pulse ${isDark ? 'border-cyber-border bg-cyber-card/70' : 'border-slate-200 bg-white'}`}>
        <div className={`h-3 w-24 rounded mb-4 ${base}`} />
        <div className={`h-8 w-32 rounded mb-2 ${base}`} />
        <div className={`h-2 w-20 rounded ${base}`} />
      </div>
    );
  }

  if (type === 'virus-card') {
    return (
      <div className={`rounded-xl border p-5 animate-pulse ${isDark ? 'border-cyber-border bg-cyber-card/70' : 'border-slate-200 bg-white'}`}>
        <div className={`h-4 w-3/4 rounded mb-3 ${base}`} />
        <div className={`h-3 w-1/2 rounded mb-4 ${base}`} />
        <div className={`h-2 w-full rounded mb-2 ${base}`} />
        <div className={`h-2 w-4/5 rounded mb-4 ${base}`} />
        <div className="flex gap-2">
          <div className={`h-6 w-16 rounded-full ${base}`} />
          <div className={`h-6 w-20 rounded-full ${base}`} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-pulse">
      {Array(rows).fill(0).map((_, i) => (
        <div key={i} className={`rounded-xl border p-5 ${isDark ? 'border-cyber-border bg-cyber-card/70' : 'border-slate-200 bg-white'}`}>
          <div className={`h-4 w-3/4 rounded mb-3 ${base}`} />
          <div className={`h-3 w-full rounded mb-2 ${base}`} />
          <div className={`h-3 w-2/3 rounded ${base}`} />
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
