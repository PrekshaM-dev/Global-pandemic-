import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, Globe, ShieldAlert, TrendingUp, Users,
  AlertTriangle, ArrowRight, RefreshCw, Heart
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import StatCard from '../components/UI/StatCard';
import AlertBadge from '../components/UI/AlertBadge';
import LoadingSkeleton from '../components/UI/LoadingSkeleton';

const PIE_COLORS = ['#06b6d4', '#10b981', '#ef4444', '#f97316'];

const HomePage = () => {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [trends, setTrends] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsData, trendsData, alertsData] = await Promise.all([
        apiService.getGlobalAnalytics(),
        apiService.getTrends(),
        apiService.getAlerts(),
      ]);
      setAnalytics(analyticsData);
      setTrends(trendsData);
      setAlerts(alertsData.slice(0, 4));
      setLastUpdated(new Date());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const gt = analytics?.global_totals;

  const pieData = gt ? [
    { name: 'Active', value: gt.active_cases },
    { name: 'Recovered', value: gt.recovered_cases },
    { name: 'Deaths', value: gt.deaths },
  ] : [];

  const continentData = analytics?.continents
    ? Object.entries(analytics.continents).map(([name, data]) => ({
        name: name.split(' ')[0],
        cases: Math.round(data.total_cases / 1_000_000),
      }))
    : [];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`relative overflow-hidden rounded-2xl p-8 border
          ${isDark
            ? 'bg-gradient-to-br from-cyber-card via-slate-900 to-cyber-bg border-cyber-border'
            : 'bg-gradient-to-br from-blue-50 via-cyan-50 to-purple-50 border-slate-200'}`}
      >
        {/* Grid BG overlay */}
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-mono px-2 py-1 rounded-full bg-green-500/15 text-green-400 border border-green-500/30 animate-pulse">
                ● SYSTEM ONLINE
              </span>
              <span className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Global Pandemic
              </span>
              <br />
              <span className={isDark ? 'text-white' : 'text-slate-800'}>Intelligence Dashboard</span>
            </h1>
            <p className={`text-sm max-w-xl leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Real-time monitoring of global virus outbreaks, pandemic analytics, vaccination data, and AI-powered risk predictions. Stay ahead of health threats.
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyber-primary hover:bg-cyan-400 text-white text-sm font-semibold transition-all shadow-glow-cyan/20"
              >
                <TrendingUp size={15} /> Analytics Hub <ArrowRight size={14} />
              </button>
              <button
                onClick={() => navigate('/viruses')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border transition-all
                  ${isDark ? 'border-cyber-border hover:border-cyber-primary/50 text-slate-300' : 'border-slate-300 hover:border-cyber-secondary text-slate-600'}`}
              >
                <Activity size={15} /> Virus Tracker
              </button>
            </div>
          </div>
          {/* Live globe icon */}
          <div className="hidden md:flex flex-col items-center gap-2 flex-shrink-0">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-cyber-primary/10 border border-cyber-primary/20 animate-ping" style={{ animationDuration: '3s' }} />
              <div className="absolute inset-4 rounded-full bg-cyber-primary/15 border border-cyber-primary/30 animate-ping" style={{ animationDuration: '2s' }} />
              <Globe size={56} className="text-cyber-primary relative z-10" />
            </div>
            <span className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>GLOBAL SURVEILLANCE</span>
          </div>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-sm font-bold uppercase tracking-widest font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Global Statistics
          </h2>
          <button onClick={fetchData} className={`flex items-center gap-1.5 text-xs ${isDark ? 'text-slate-500 hover:text-cyber-primary' : 'text-slate-400 hover:text-cyber-secondary'} transition-colors`}>
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            [0,1,2,3].map(i => <LoadingSkeleton key={i} type="stat" />)
          ) : (
            <>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <StatCard title="Total Cases" value={gt?.total_cases} icon={Globe} color="cyan" subtitle="All viruses combined" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <StatCard title="Active Cases" value={gt?.active_cases} icon={Activity} color="orange" subtitle="Currently infected" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <StatCard title="Recovered" value={gt?.recovered_cases} icon={Heart} color="green" subtitle={`${analytics?.recovery_ratio}% recovery rate`} />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                <StatCard title="Deaths" value={gt?.deaths} icon={ShieldAlert} color="red" subtitle={`${analytics?.death_ratio}% mortality rate`} />
              </motion.div>
            </>
          )}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Line Chart */}
        <div className={`lg:col-span-2 rounded-xl border p-5 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <h3 className={`text-sm font-bold mb-4 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            📈 Monthly Case Trend (Annual View)
          </h3>
          {loading ? (
            <div className="h-48 rounded bg-slate-500/10 animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1f2d4d' : '#e2e8f0'} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: isDark ? '#64748b' : '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: isDark ? '#64748b' : '#94a3b8' }} tickFormatter={v => `${(v/1e6).toFixed(0)}M`} />
                <Tooltip
                  contentStyle={{ background: isDark ? '#131e35' : '#fff', border: `1px solid ${isDark ? '#1f2d4d' : '#e2e8f0'}`, borderRadius: 8, fontSize: 11 }}
                  formatter={(val) => [`${(val/1e6).toFixed(2)}M`]}
                />
                <Line type="monotone" dataKey="total_cases" stroke="#06b6d4" strokeWidth={2} dot={false} name="Total" />
                <Line type="monotone" dataKey="recovered" stroke="#10b981" strokeWidth={2} dot={false} name="Recovered" />
                <Line type="monotone" dataKey="deaths" stroke="#ef4444" strokeWidth={2} dot={false} name="Deaths" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Case Distribution Pie */}
        <div className={`rounded-xl border p-5 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <h3 className={`text-sm font-bold mb-4 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            🍩 Case Distribution
          </h3>
          {loading ? (
            <div className="h-48 rounded bg-slate-500/10 animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: isDark ? '#131e35' : '#fff', border: `1px solid ${isDark ? '#1f2d4d' : '#e2e8f0'}`, borderRadius: 8, fontSize: 11 }}
                  formatter={(val) => [(val/1e6).toFixed(2) + 'M']}
                />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bottom Row: Alerts + Top Countries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <div className={`rounded-xl border p-5 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-sm font-bold flex items-center gap-2 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              <AlertTriangle size={15} className="text-orange-400" /> Recent Outbreak Alerts
            </h3>
            <button onClick={() => navigate('/dashboard')} className="text-xs text-cyber-primary hover:underline">View all</button>
          </div>
          <div className="space-y-2">
            {loading ? (
              <LoadingSkeleton rows={3} type="table" />
            ) : alerts.length > 0 ? (
              alerts.map(alert => <AlertBadge key={alert.alert_id} alert={alert} />)
            ) : (
              <p className={`text-sm text-center py-6 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No active alerts</p>
            )}
          </div>
        </div>

        {/* Top Affected Countries */}
        <div className={`rounded-xl border p-5 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-sm font-bold flex items-center gap-2 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              <Users size={15} className="text-cyan-400" /> Top Affected Countries
            </h3>
            <button onClick={() => navigate('/countries')} className="text-xs text-cyber-primary hover:underline">Compare</button>
          </div>
          <div className="space-y-3">
            {loading ? (
              <LoadingSkeleton rows={5} type="table" />
            ) : (
              analytics?.top_countries?.map((country, idx) => {
                const maxCases = analytics.top_countries[0]?.total_cases || 1;
                const pct = Math.round((country.total_cases / maxCases) * 100);
                return (
                  <div key={country.country_name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className={`font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        #{idx + 1} {country.country_name}
                      </span>
                      <span className="text-cyber-primary font-mono">
                        {(country.total_cases / 1e6).toFixed(1)}M
                      </span>
                    </div>
                    <div className={`h-1.5 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                      <div
                        className="h-1.5 rounded-full bg-gradient-to-r from-cyber-primary to-cyber-accent transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Dangerous Viruses */}
      {!loading && analytics?.dangerous_viruses && (
        <div className={`rounded-xl border p-5 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            <ShieldAlert size={15} className="text-red-400" /> Most Dangerous Viruses (by Mortality Rate)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {analytics.dangerous_viruses.slice(0, 5).map((v) => {
              const sev = { Critical: 'red', High: 'orange', Medium: 'cyan', Low: 'green' }[v.severity] || 'cyan';
              const sevClass = {
                red: 'bg-red-500/10 border-red-500/30 text-red-400',
                orange: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
                cyan: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
                green: 'bg-green-500/10 border-green-500/30 text-green-400',
              }[sev];
              return (
                <motion.div
                  key={v.virus_name}
                  whileHover={{ scale: 1.03 }}
                  onClick={() => navigate('/viruses')}
                  className={`p-3 rounded-lg border cursor-pointer ${isDark ? 'bg-cyber-cardLight/50 border-cyber-border' : 'bg-slate-50 border-slate-200'}`}
                >
                  <p className={`text-xs font-bold mb-2 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{v.virus_name}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-mono ${sevClass}`}>{v.severity}</span>
                  <p className="text-red-400 font-bold font-mono text-lg mt-2">{v.mortality_rate}%</p>
                  <p className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>mortality rate</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
