import React from 'react';
import { AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const AlertBadge = ({ alert, onDelete, isAdmin }) => {
  const { isDark } = useTheme();

  const riskConfig = {
    Critical: { icon: XCircle,       color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/30',    dot: 'bg-red-500' },
    Warning:  { icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', dot: 'bg-orange-400' },
    Info:     { icon: Info,          color: 'text-cyan-400',   bg: 'bg-cyan-500/10',   border: 'border-cyan-500/30',   dot: 'bg-cyan-400' },
  };

  const cfg = riskConfig[alert.risk_level] || riskConfig.Info;
  const Icon = cfg.icon;

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${cfg.bg} ${cfg.border} transition-all`}>
      <div className="flex items-center gap-2 mt-0.5">
        <span className={`w-2 h-2 rounded-full ${cfg.dot} animate-pulse flex-shrink-0`} />
        <Icon size={15} className={`${cfg.color} flex-shrink-0`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-bold font-mono uppercase ${cfg.color}`}>{alert.risk_level}</span>
          {alert.virus_name && <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>• {alert.virus_name}</span>}
          {alert.country_name && <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>• {alert.country_name}</span>}
        </div>
        <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          {alert.alert_message}
        </p>
        <p className={`text-[10px] mt-1 font-mono ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
          {new Date(alert.created_at).toLocaleString()}
        </p>
      </div>
      {isAdmin && onDelete && (
        <button
          onClick={() => onDelete(alert.alert_id)}
          className="p-1 rounded hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all flex-shrink-0"
          title="Delete Alert"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
};

export default AlertBadge;
