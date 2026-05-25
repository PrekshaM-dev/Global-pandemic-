import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldAlert, AlertTriangle, Trash2, Plus, 
  CheckCircle, Globe, Activity, RefreshCw 
} from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AlertBadge from '../components/UI/AlertBadge';
import LoadingSkeleton from '../components/UI/LoadingSkeleton';

const AdminPanel = () => {
  const { isDark } = useTheme();
  const { user, isAdmin } = useAuth();
  
  const [alerts, setAlerts] = useState([]);
  const [viruses, setViruses] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [form, setForm] = useState({
    virus_id: '',
    country_id: '',
    risk_level: 'Info',
    alert_message: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [alertsData, virusesData, countriesData] = await Promise.all([
        apiService.getAlerts(),
        apiService.getViruses(),
        apiService.getCountries()
      ]);
      setAlerts(alertsData || []);
      setViruses(virusesData || []);
      setCountries(countriesData || []);

      // Autofill first selections
      if (virusesData?.length > 0 && countriesData?.length > 0) {
        setForm(prev => ({
          ...prev,
          virus_id: virusesData[0].virus_id,
          country_id: countriesData[0].country_id
        }));
      }
    } catch (e) {
      console.error("Error fetching admin datasets:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAlertSubmit = async (e) => {
    e.preventDefault();
    if (!form.alert_message.trim()) return;
    try {
      await apiService.createAlert(form);
      alert('Outbreak Alert Broadcasted.');
      setForm(prev => ({ ...prev, alert_message: '' }));
      fetchData();
    } catch (err) {
      alert('Failed to broadcast alert: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleAlertDelete = async (id) => {
    if (window.confirm("Purge and retract this broadcast alert?")) {
      try {
        await apiService.deleteAlert(id);
        fetchData();
        alert('Alert retracted successfully.');
      } catch (err) {
        alert('Action failed: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <ShieldAlert size={64} className="text-red-500 animate-pulse" />
        <h1 className="text-2xl font-bold font-mono text-red-500">ACCESS RESTRICTED</h1>
        <p className={`text-xs max-w-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Unauthorized terminal access detected. This section requires Administrative level security credentials to decrypt and read.
        </p>
      </div>
    );
  }

  const inputClass = `w-full px-3 py-2 rounded border outline-none text-xs transition-all
    ${isDark 
      ? 'bg-cyber-cardLight border-cyber-border text-slate-200 focus:border-cyber-primary' 
      : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-cyber-secondary'}`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center pb-4 border-b border-inherit">
        <div>
          <h1 className={`text-2xl font-bold font-mono tracking-tight flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
            <ShieldAlert className="text-red-400" size={24} /> ADMINISTRATIVE COMMAND TERMINAL
          </h1>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Direct database access override. Broadcast outbreak advisories, issue regional warnings, and audit log parameters.
          </p>
        </div>
        <button 
          onClick={fetchData}
          className={`p-2 rounded-lg border transition-all ${isDark ? 'border-cyber-border text-slate-400 hover:text-red-400' : 'border-slate-200 text-slate-500 hover:text-cyber-secondary'}`}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left side: Alert Dispatcher form */}
        <div className="lg:col-span-1">
          <div className={`p-5 rounded-xl border ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
            <h2 className="text-sm font-bold font-mono uppercase tracking-wider mb-4 text-red-400 flex items-center gap-2">
              <AlertTriangle size={16} /> Broadcast Advisory
            </h2>

            <form onSubmit={handleAlertSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-mono opacity-65">Associated Pathogen</label>
                <select
                  value={form.virus_id}
                  onChange={e => setForm({ ...form, virus_id: e.target.value })}
                  className={inputClass}
                  required
                >
                  {viruses.map(v => <option key={v.virus_id} value={v.virus_id}>{v.virus_name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono opacity-65">Target Region / Country</label>
                <select
                  value={form.country_id}
                  onChange={e => setForm({ ...form, country_id: e.target.value })}
                  className={inputClass}
                  required
                >
                  {countries.map(c => <option key={c.country_id} value={c.country_id}>{c.country_name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono opacity-65">Advisory Risk Level</label>
                <select
                  value={form.risk_level}
                  onChange={e => setForm({ ...form, risk_level: e.target.value })}
                  className={inputClass}
                  required
                >
                  <option value="Info">Info (General Bulletin)</option>
                  <option value="Warning">Warning (Outbreak Warning)</option>
                  <option value="Critical">Critical (Pandemic Lockdown)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono opacity-65">Advisory Message</label>
                <textarea
                  value={form.alert_message}
                  onChange={e => setForm({ ...form, alert_message: e.target.value })}
                  placeholder="Input detailed alert coordinates, recommendations, and local mitigation steps..."
                  className={`${inputClass} h-24 resize-none`}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-red-500 hover:bg-red-400 text-white font-bold text-xs font-mono transition-all shadow-md shadow-red-500/10 flex items-center justify-center gap-2"
              >
                <Plus size={14} /> COMMIT AND BROADCAST
              </button>
            </form>
          </div>
        </div>

        {/* Right side: Live advisory list for deletion */}
        <div className="lg:col-span-2 space-y-4">
          <div className={`p-5 rounded-xl border ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
            <h2 className={`text-sm font-bold font-mono uppercase tracking-wider mb-4 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              📜 Active Advisory Feeds ({alerts.length})
            </h2>

            <div className="space-y-3">
              {loading ? (
                <LoadingSkeleton rows={4} type="table" />
              ) : alerts.length > 0 ? (
                alerts.map(alert => (
                  <AlertBadge 
                    key={alert.alert_id} 
                    alert={alert} 
                    isAdmin={true} 
                    onDelete={handleAlertDelete} 
                  />
                ))
              ) : (
                <p className="text-center py-10 text-xs font-mono opacity-50">No advisories currently broadcasted.</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminPanel;
