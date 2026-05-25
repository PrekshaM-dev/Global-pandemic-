import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'cyan', trend, loading }) => {
  const { isDark } = useTheme();

  const colorMap = {
    cyan:   { bg: 'bg-cyan-500/10',   border: 'border-cyan-500/30',   text: 'text-cyan-400',   glow: 'shadow-glow-cyan' },
    red:    { bg: 'bg-red-500/10',    border: 'border-red-500/30',    text: 'text-red-400',    glow: 'shadow-glow-red' },
    green:  { bg: 'bg-green-500/10',  border: 'border-green-500/30',  text: 'text-green-400',  glow: '' },
    orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', glow: '' },
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', glow: 'shadow-glow-purple' },
  };

  const c = colorMap[color] || colorMap.cyan;

  const formatNumber = (num) => {
    if (!num && num !== 0) return '—';
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + 'M';
    if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  return (
    <div className={`relative rounded-xl border p-5 transition-all duration-300 hover:scale-[1.02] ${c.border} ${c.bg} ${c.glow}/10
      ${isDark ? 'bg-cyber-card/70' : 'bg-white/80 shadow-md'}`}>
      
      <div className="flex items-start justify-between mb-3">
        <p className={`text-xs font-semibold uppercase tracking-widest font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          {title}
        </p>
        {Icon && (
          <div className={`p-2 rounded-lg ${c.bg} ${c.border} border`}>
            <Icon size={16} className={c.text} />
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-8 w-32 rounded bg-slate-500/20 animate-pulse" />
      ) : (
        <p className={`text-3xl font-bold tracking-tight ${c.text}`}>
          {formatNumber(value)}
        </p>
      )}

      {subtitle && (
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{subtitle}</p>
      )}

      {trend !== undefined && (
        <div className={`mt-2 text-xs font-mono ${trend >= 0 ? 'text-red-400' : 'text-green-400'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% from last month
        </div>
      )}
    </div>
  );
};

export default StatCard;
