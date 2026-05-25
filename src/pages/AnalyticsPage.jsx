import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, Activity, ShieldAlert, Award, 
  HelpCircle, RefreshCw, Sparkles, Filter 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { apiService } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import StatCard from '../components/UI/StatCard';
import LoadingSkeleton from '../components/UI/LoadingSkeleton';

const AnalyticsPage = () => {
  const { isDark } = useTheme();
  const [predictions, setPredictions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterContinent, setFilterContinent] = useState('All');
  const [riskThreshold, setRiskThreshold] = useState(50);

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [predsData, analData] = await Promise.all([
        apiService.getPredictions(),
        apiService.getGlobalAnalytics()
      ]);
      setPredictions(predsData || []);
      setAnalytics(analData || null);
    } catch (e) {
      console.error("Error loading analytics:", e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(false);
    const interval = setInterval(() => {
      fetchData(true);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const continents = analytics?.continents 
    ? ['All', ...Object.keys(analytics.continents)]
    : ['All'];

  const filteredContinentData = analytics?.continents
    ? Object.entries(analytics.continents)
        .filter(([name]) => filterContinent === 'All' || name === filterContinent)
        .map(([name, data]) => ({
          name,
          cases: data.total_cases,
          active: data.active_cases,
          recovered: data.recovered_cases,
          deaths: data.deaths
        }))
    : [];

  const filteredPredictions = predictions.filter(p => p.risk_score >= riskThreshold);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className={`text-2xl font-bold font-mono tracking-tight flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
            <TrendingUp className="text-cyber-primary" size={24} /> ANALYTICS & PREDICTIONS HUB
          </h1>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Explore historical virus trends, comparative analysis, and AI-predicted risk profiles.
          </p>
        </div>
        <button 
          onClick={fetchData} 
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all
            ${isDark 
              ? 'border-cyber-border hover:border-cyber-primary bg-cyber-card/30 text-slate-300' 
              : 'border-slate-200 hover:border-cyber-secondary bg-white text-slate-600'}`}
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          REFRESH DATA
        </button>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Continent breakdown */}
        <div className={`lg:col-span-2 rounded-xl border p-5 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 className={`text-sm font-bold font-mono uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              🌍 Continental Impact comparison
            </h2>
            <div className="flex items-center gap-2">
              <Filter size={14} className="opacity-60" />
              <select
                value={filterContinent}
                onChange={(e) => setFilterContinent(e.target.value)}
                className={`text-xs p-1 rounded border outline-none font-mono ${isDark ? 'bg-cyber-cardLight border-cyber-border text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
              >
                {continents.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="h-64 rounded bg-slate-500/10 animate-pulse" />
          ) : filteredContinentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={filteredContinentData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1f2d4d' : '#e2e8f0'} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: isDark ? '#64748b' : '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: isDark ? '#64748b' : '#94a3b8' }} tickFormatter={v => `${(v/1e6).toFixed(0)}M`} />
                <Tooltip 
                  contentStyle={{ background: isDark ? '#131e35' : '#fff', border: `1px solid ${isDark ? '#1f2d4d' : '#e2e8f0'}`, borderRadius: 8, fontSize: 11 }}
                  formatter={v => [(v/1e6).toFixed(2) + 'M']}
                />
                <Legend iconType="rect" wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="cases" fill="#06b6d4" name="Total Cases" />
                <Bar dataKey="active" fill="#f97316" name="Active" />
                <Bar dataKey="recovered" fill="#10b981" name="Recovered" />
                <Bar dataKey="deaths" fill="#ef4444" name="Deaths" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center py-20 text-xs opacity-55">No continent data match found.</p>
          )}
        </div>

        {/* Global Summary statistics */}
        <div className={`rounded-xl border p-5 flex flex-col justify-between ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <div>
            <h2 className={`text-sm font-bold font-mono mb-4 uppercase tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              ⚡ System Efficiency Metrics
            </h2>
            {loading ? (
              <div className="space-y-4">
                <div className="h-10 rounded bg-slate-500/10 animate-pulse" />
                <div className="h-10 rounded bg-slate-500/10 animate-pulse" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg border ${isDark ? 'bg-cyber-cardLight/50 border-cyber-border' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[10px] uppercase font-mono tracking-widest opacity-60">Global Recovery Ratio</p>
                  <p className="text-2xl font-bold font-mono text-green-400 mt-1">{analytics?.recovery_ratio}%</p>
                  <div className="h-1.5 w-full bg-slate-700 rounded-full mt-2 overflow-hidden">
                    <div className="h-1.5 bg-green-400 rounded-full" style={{ width: `${analytics?.recovery_ratio}%` }} />
                  </div>
                </div>

                <div className={`p-4 rounded-lg border ${isDark ? 'bg-cyber-cardLight/50 border-cyber-border' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[10px] uppercase font-mono tracking-widest opacity-60">Global Mortality Index</p>
                  <p className="text-2xl font-bold font-mono text-red-400 mt-1">{analytics?.death_ratio}%</p>
                  <div className="h-1.5 w-full bg-slate-700 rounded-full mt-2 overflow-hidden">
                    <div className="h-1.5 bg-red-400 rounded-full" style={{ width: `${analytics?.death_ratio * 10}%` }} />
                  </div>
                </div>

                <div className={`p-4 rounded-lg border ${isDark ? 'bg-cyber-cardLight/50 border-cyber-border' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[10px] uppercase font-mono tracking-widest opacity-60">Monitored Vectors</p>
                  <p className="text-2xl font-bold font-mono text-cyan-400 mt-1">
                    {analytics?.global_totals ? Object.keys(analytics?.continents).length : 0} continents
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Predictions Engine */}
      <div className={`rounded-xl border p-5 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className={`text-base font-bold font-mono flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
              <Sparkles className="text-purple-400" size={18} /> AI OUTBREAK RISK PREDICTIONS
            </h2>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Combines virus severity, weekly case velocity, and country healthcare indexes to predict future outbreaks.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span>Filter Risk Score:</span>
            <input
              type="range"
              min="0"
              max="90"
              value={riskThreshold}
              onChange={(e) => setRiskThreshold(Number(e.target.value))}
              className="accent-cyber-primary w-24"
            />
            <span className="text-cyber-primary font-bold">{riskThreshold}+</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Table */}
          <div className="lg:col-span-2">
            {loading ? (
              <LoadingSkeleton rows={4} type="table" />
            ) : filteredPredictions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className={`border-b ${isDark ? 'border-cyber-border text-slate-400' : 'border-slate-200 text-slate-500'} font-mono uppercase tracking-wider`}>
                      <th className="py-3 px-4">Virus</th>
                      <th className="py-3 px-4">Country</th>
                      <th className="py-3 px-4 text-center">Healthcare Index</th>
                      <th className="py-3 px-4 text-center">Weekly Case Vel.</th>
                      <th className="py-3 px-4 text-right">Risk Assessment Score</th>
                      <th className="py-3 px-4">Recommendation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {filteredPredictions.map((pred, i) => {
                      const level = pred.risk_score >= 80 ? 'CRITICAL' : pred.risk_score >= 50 ? 'HIGH' : 'MEDIUM';
                      const riskColor = level === 'CRITICAL' ? 'text-red-400' : level === 'HIGH' ? 'text-orange-400' : 'text-cyan-400';
                      return (
                        <tr 
                          key={i} 
                          className={`hover:bg-slate-500/5 transition-colors border-b ${isDark ? 'border-cyber-border/40' : 'border-slate-100'}`}
                        >
                          <td className="py-3.5 px-4 font-semibold">{pred.virus_name}</td>
                          <td className="py-3.5 px-4 font-medium">{pred.country_name}</td>
                          <td className="py-3.5 px-4 text-center font-mono">{pred.healthcare_score}%</td>
                          <td className="py-3.5 px-4 text-center font-mono text-orange-400">+{pred.projected_weekly_growth}</td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold">
                            <span className={riskColor}>{pred.risk_score}% ({level})</span>
                          </td>
                          <td className={`py-3.5 px-4 leading-relaxed max-w-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{pred.recommendation}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-12 text-xs opacity-50 font-mono">No threat vectors matching the risk threshold ({riskThreshold}%).</p>
            )}
          </div>

          {/* Radar Chart */}
          <div className={`p-4 rounded-xl border flex flex-col justify-between ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono opacity-80 mb-2 text-center text-purple-400">
              Outbreak Threat Vectors
            </h3>
            {!loading && filteredPredictions.length > 0 ? (
              <div className="h-[220px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={filteredPredictions.slice(0, 5).map(p => ({
                    subject: `${p.virus_name.slice(0, 8)} (${p.country_name.slice(0, 3)})`,
                    Risk: p.risk_score,
                    Healthcare: p.healthcare_score
                  }))}>
                    <PolarGrid stroke={isDark ? '#1f2d4d' : '#e2e8f0'} />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 8, fill: isDark ? '#94a3b8' : '#64748b' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 7, fill: isDark ? '#475569' : '#94a3b8' }} />
                    <Radar name="Risk Index" dataKey="Risk" stroke="#a855f7" fill="#a855f7" fillOpacity={0.4} />
                    <Radar name="Healthcare" dataKey="Healthcare" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                    <Legend wrapperStyle={{ fontSize: 8 }} />
                    <Tooltip contentStyle={{ background: isDark ? '#131e35' : '#fff', border: `1px solid ${isDark ? '#1f2d4d' : '#e2e8f0'}`, borderRadius: 8, fontSize: 9 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center py-12 text-xs opacity-50 font-mono">No data to display in threat vector analysis.</p>
            )}
            <p className={`text-[9px] text-center font-mono opacity-65 leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Comparing threat level risk index (Purple) against local healthcare index (Green).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
