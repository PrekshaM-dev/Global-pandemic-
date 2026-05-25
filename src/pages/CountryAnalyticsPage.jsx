import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Search, Plus, Edit2, Trash2, Globe, Users, 
  Heart, ShieldAlert, CheckCircle, RefreshCw, BarChart2 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LoadingSkeleton from '../components/UI/LoadingSkeleton';

const COLORS = ['#06b6d4', '#f97316', '#10b981', '#ef4444', '#a855f7', '#ec4899'];

const CountryAnalyticsPage = () => {
  const { isDark } = useTheme();
  const { user, isAdmin } = useAuth();

  const [countries, setCountries] = useState([]);
  const [viruses, setViruses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [countryDetail, setCountryDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Case CRUD Forms
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [caseFormMode, setCaseFormMode] = useState('add'); // 'add' | 'edit'
  const [selectedCase, setSelectedCase] = useState(null);
  const [caseForm, setCaseForm] = useState({
    virus_id: '',
    total_cases: 0,
    active_cases: 0,
    recovered_cases: 0,
    deaths: 0
  });

  // Country CRUD Forms (for Admin)
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [countryFormMode, setCountryFormMode] = useState('add');
  const [countryForm, setCountryForm] = useState({
    country_name: '',
    population: 0,
    continent: 'Asia',
    healthcare_index: 75.0
  });

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [countriesData, virusesData] = await Promise.all([
        apiService.getCountries(searchQuery),
        apiService.getViruses()
      ]);
      setCountries(countriesData || []);
      setViruses(virusesData || []);
      
      // Keep detail synced if one is selected
      if (selectedCountry) {
        if (silent) {
          const data = await apiService.getCountryDetail(selectedCountry.country_id);
          setCountryDetail(data);
        } else {
          fetchCountryDetail(selectedCountry.country_id);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchCountryDetail = async (id) => {
    setDetailLoading(true);
    try {
      const data = await apiService.getCountryDetail(id);
      setCountryDetail(data);
    } catch (e) {
      console.error(e);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchData(false);
    const interval = setInterval(() => {
      fetchData(true);
    }, 60000);
    return () => clearInterval(interval);
  }, [searchQuery]);

  const handleSelectCountry = (country) => {
    setSelectedCountry(country);
    fetchCountryDetail(country.country_id);
  };

  // Case CRUD Handlers
  const handleOpenAddCase = () => {
    setCaseForm({
      virus_id: viruses[0]?.virus_id || '',
      total_cases: 0,
      active_cases: 0,
      recovered_cases: 0,
      deaths: 0
    });
    setCaseFormMode('add');
    setShowCaseModal(true);
  };

  const handleOpenEditCase = (cRecord) => {
    setSelectedCase(cRecord);
    setCaseForm({
      virus_id: cRecord.virus_id,
      total_cases: cRecord.total_cases,
      active_cases: cRecord.active_cases,
      recovered_cases: cRecord.recovered_cases,
      deaths: cRecord.deaths
    });
    setCaseFormMode('edit');
    setShowCaseModal(true);
  };

  const handleCaseSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...caseForm,
        country_id: selectedCountry.country_id
      };

      if (caseFormMode === 'add') {
        await apiService.createCase(payload);
        alert('Case profile added successfully.');
      } else {
        await apiService.updateCase(selectedCase.case_id, payload);
        alert('Case profile updated successfully.');
      }
      setShowCaseModal(false);
      fetchCountryDetail(selectedCountry.country_id);
    } catch (err) {
      alert('Action failed: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleCaseDelete = async (caseId) => {
    if (window.confirm("Purge this outbreak caseload record from country log?")) {
      try {
        await apiService.deleteCase(caseId);
        fetchCountryDetail(selectedCountry.country_id);
        alert('Case record purged.');
      } catch (err) {
        alert('Purge failed: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  // Country CRUD Handlers
  const handleOpenAddCountry = () => {
    setCountryForm({
      country_name: '',
      population: 0,
      continent: 'Asia',
      healthcare_index: 75.0
    });
    setCountryFormMode('add');
    setShowCountryModal(true);
  };

  const handleOpenEditCountry = () => {
    setCountryForm({
      country_name: selectedCountry.country_name,
      population: selectedCountry.population,
      continent: selectedCountry.continent,
      healthcare_index: selectedCountry.healthcare_index
    });
    setCountryFormMode('edit');
    setShowCountryModal(true);
  };

  const handleCountrySubmit = async (e) => {
    e.preventDefault();
    try {
      if (countryFormMode === 'add') {
        const newCountry = await apiService.createCountry(countryForm);
        alert('Country registered in global monitor database.');
        setSelectedCountry(newCountry);
      } else {
        const updatedCountry = await apiService.updateCountry(selectedCountry.country_id, countryForm);
        alert('Country data parameters updated.');
        setSelectedCountry(updatedCountry);
      }
      setShowCountryModal(false);
      fetchData();
    } catch (err) {
      alert('Failed to register/modify country: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleCountryDelete = async (id) => {
    if (window.confirm("CRITICAL WARNING: Purging this country will permanently delete all associated case trackers from the database. Proceed with purge?")) {
      try {
        await apiService.deleteCountry(id);
        setSelectedCountry(null);
        setCountryDetail(null);
        fetchData();
        alert('Country purged from system.');
      } catch (err) {
        alert('Purge failed: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  const handleExportCSV = () => {
    if (!countryDetail || !countryDetail.cases || countryDetail.cases.length === 0) {
      alert("No case data available to export.");
      return;
    }

    const headers = ["Pathogen", "Total Cases", "Active Cases", "Recovered Cases", "Deaths", "Last Updated"];
    const rows = countryDetail.cases.map(c => [
      c.virus_name,
      c.total_cases,
      c.active_cases,
      c.recovered_cases,
      c.deaths,
      new Date(c.last_updated).toLocaleString()
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${selectedCountry.country_name.replace(/\s+/g, '_')}_caseload_report.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chartData = countryDetail?.cases?.map(c => ({
    name: c.virus_name,
    Active: c.active_cases,
    Recovered: c.recovered_cases,
    Deaths: c.deaths
  })) || [];

  const inputClass = `w-full px-3 py-2 rounded border outline-none text-xs transition-all
    ${isDark 
      ? 'bg-cyber-cardLight border-cyber-border text-slate-200 focus:border-cyber-primary' 
      : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-cyber-secondary'}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      
      {/* Left side: Search & list */}
      <div className="lg:col-span-1 space-y-4">
        <div className={`p-4 rounded-xl border ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-sm font-bold font-mono tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              🏳️ REGIONAL MONITORS
            </h2>
            {user && isAdmin && (
              <button
                onClick={handleOpenAddCountry}
                className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded bg-cyber-primary text-white hover:bg-cyan-400 font-mono transition-all"
              >
                <Plus size={12} /> ADD REGION
              </button>
            )}
          </div>

          <div className="relative mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              placeholder="Search region by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-4 py-2 rounded-lg text-xs border outline-none font-mono ${
                isDark ? 'bg-cyber-cardLight border-cyber-border text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            />
          </div>

          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {loading ? (
              <LoadingSkeleton rows={4} type="table" />
            ) : countries.length > 0 ? (
              countries.map((c) => {
                const isActive = selectedCountry?.country_id === c.country_id;
                return (
                  <div
                    key={c.country_id}
                    onClick={() => handleSelectCountry(c)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:scale-[1.01] ${
                      isActive
                        ? isDark 
                          ? 'border-cyber-primary bg-cyber-primary/10 shadow-glow-cyan/15'
                          : 'border-cyber-secondary bg-cyber-secondary/10'
                        : isDark ? 'bg-cyber-cardLight/40 border-cyber-border/60 hover:bg-cyber-cardLight/70' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-xs font-bold font-mono">{c.country_name}</p>
                      <span className={`text-[9px] font-mono opacity-65`}>{c.continent}</span>
                    </div>
                    <div className="flex justify-between items-center mt-2.5 text-[9px] opacity-75 font-mono">
                      <span>👥 Pop: {(c.population / 1e6).toFixed(1)}M</span>
                      <span className="text-cyan-400">🏥 Health Index: {c.healthcare_index}%</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-center py-8 text-xs opacity-50 font-mono">No matching regions found.</p>
            )}
          </div>
        </div>
      </div>

      {/* Right side: Country detailed stats */}
      <div className="lg:col-span-2">
        {selectedCountry ? (
          <div className={`rounded-xl border p-6 space-y-6 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-inherit">
              <div>
                <h2 className="text-xl font-bold font-mono tracking-wide flex items-center gap-2">
                  <Globe className="text-cyber-primary" size={20} /> {selectedCountry.country_name}
                </h2>
                <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Region: {selectedCountry.continent} • Population: {selectedCountry.population.toLocaleString()}
                </p>
              </div>

              {/* Admin buttons for country */}
              <div className="flex items-center gap-2">
                {user && isAdmin && (
                  <>
                    <button
                      onClick={handleOpenEditCountry}
                      className={`p-2 rounded-lg border transition-all ${isDark ? 'border-cyber-border text-slate-400 hover:text-cyan-400 hover:border-cyan-400/50' : 'border-slate-200 text-slate-500 hover:text-cyber-secondary hover:border-cyber-secondary/50'}`}
                      title="Edit Country Data"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => handleCountryDelete(selectedCountry.country_id)}
                      className="p-2 rounded-lg border border-red-500/20 text-red-400 hover:text-red-300 hover:bg-red-500/10 hover:border-red-500/50 transition-all"
                      title="Purge Country"
                    >
                      <Trash2 size={15} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Country Parameters Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`p-4 rounded-lg border font-mono ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <Users size={14} className="text-cyber-primary" />
                  <span className="text-[10px] uppercase opacity-60">Total Population</span>
                </div>
                <p className="text-base font-bold">{selectedCountry.population.toLocaleString()}</p>
              </div>

              <div className={`p-4 rounded-lg border font-mono ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <Heart size={14} className="text-green-400" />
                  <span className="text-[10px] uppercase opacity-60">Healthcare Index</span>
                </div>
                <p className="text-base font-bold text-green-400">{selectedCountry.healthcare_index}%</p>
              </div>

              <div className={`p-4 rounded-lg border font-mono ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <Globe size={14} className="text-purple-400" />
                  <span className="text-[10px] uppercase opacity-60">Continent Zone</span>
                </div>
                <p className="text-base font-bold text-purple-400">{selectedCountry.continent}</p>
              </div>
            </div>

            {/* Visual outbreak breakdown charts */}
            {chartData.length > 0 && (
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-cyber-cardLight/15 border-cyber-border/40' : 'bg-slate-50 border-slate-100'}`}>
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono opacity-80 mb-4 flex items-center gap-1.5">
                  <BarChart2 size={14} className="text-cyan-400" /> Pathogen Distribution Breakdown
                </h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1f2d4d' : '#e2e8f0'} />
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: isDark ? '#64748b' : '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 9, fill: isDark ? '#64748b' : '#94a3b8' }} />
                    <Tooltip 
                      contentStyle={{ background: isDark ? '#131e35' : '#fff', border: `1px solid ${isDark ? '#1f2d4d' : '#e2e8f0'}`, borderRadius: 8, fontSize: 10 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 9 }} />
                    <Bar dataKey="Active" fill="#f97316" />
                    <Bar dataKey="Recovered" fill="#10b981" />
                    <Bar dataKey="Deaths" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* In-country active virus logs (CASES) */}
            <div className="space-y-4 pt-4 border-t border-inherit">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono opacity-80">🔥 Active Outbreak Caseload Reports</h3>
                <div className="flex items-center gap-2">
                  {countryDetail?.cases && countryDetail.cases.length > 0 && (
                    <button
                      onClick={handleExportCSV}
                      className="flex items-center gap-1 text-[9px] font-bold px-2 py-1 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 transition-all font-mono animate-pulse"
                    >
                      <FileText size={11} /> EXPORT CSV
                    </button>
                  )}
                  {user && (
                    <button
                      onClick={handleOpenAddCase}
                      className="flex items-center gap-1 text-[9px] font-bold px-2 py-1 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/25 transition-all font-mono"
                    >
                      <Plus size={11} /> REPORT CASE UPDATE
                    </button>
                  )}
                </div>
              </div>

              {detailLoading ? (
                <LoadingSkeleton rows={2} type="table" />
              ) : countryDetail?.cases && countryDetail.cases.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className={`border-b ${isDark ? 'border-cyber-border text-slate-400' : 'border-slate-200 text-slate-500'} font-mono uppercase tracking-wider`}>
                        <th className="py-2.5 px-3">Pathogen</th>
                        <th className="py-2.5 px-3 text-right">Total Cases</th>
                        <th className="py-2.5 px-3 text-right">Active</th>
                        <th className="py-2.5 px-3 text-right">Recovered</th>
                        <th className="py-2.5 px-3 text-right">Deaths</th>
                        <th className="py-2.5 px-3 text-center">Last Updated</th>
                        {user && <th className="py-2.5 px-3 text-right">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-inherit">
                      {countryDetail.cases.map((c) => (
                        <tr key={c.case_id} className={`hover:bg-slate-500/5 transition-colors border-b ${isDark ? 'border-cyber-border/30' : 'border-slate-100'}`}>
                          <td className="py-2.5 px-3 font-semibold text-cyan-400">{c.virus_name}</td>
                          <td className="py-2.5 px-3 text-right font-mono">{c.total_cases.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-orange-400 font-medium">{c.active_cases.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-green-400">{c.recovered_cases.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-red-400 font-bold">{c.deaths.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-center font-mono opacity-60 text-[10px]">{new Date(c.last_updated).toLocaleDateString()}</td>
                          {user && (
                            <td className="py-2.5 px-3 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => handleOpenEditCase(c)}
                                  className="p-1 rounded hover:bg-cyan-500/10 text-cyan-400 hover:text-cyan-300 transition-colors"
                                  title="Edit caseload details"
                                >
                                  <Edit2 size={11} />
                                </button>
                                {isAdmin && (
                                  <button
                                    onClick={() => handleCaseDelete(c.case_id)}
                                    className="p-1 rounded hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-colors"
                                    title="Purge record"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className={`text-xs py-5 text-center rounded border border-dashed font-mono ${isDark ? 'border-cyber-border text-slate-500' : 'border-slate-200 text-slate-400'}`}>
                  No active outbreak metrics reported inside this region.
                </p>
              )}
            </div>

          </div>
        ) : (
          <div className={`h-[60vh] flex flex-col items-center justify-center rounded-xl border border-dashed ${isDark ? 'border-cyber-border/60 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
            <Globe size={48} className="opacity-30 mb-2 animate-pulse" />
            <p className="text-xs font-mono">Select a monitored region to view caseloads and statistics.</p>
          </div>
        )}
      </div>

      {/* Case CRUD Modal */}
      <AnimatePresence>
        {showCaseModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md rounded-xl border p-6 relative ${isDark ? 'bg-cyber-card border-cyber-border' : 'bg-white border-slate-200 shadow-xl'}`}
            >
              <h2 className="text-sm font-bold font-mono uppercase tracking-wider mb-4 text-cyan-400 flex items-center gap-2">
                <Plus size={16} /> {caseFormMode === 'add' ? 'Report New Outbreak Caseload' : 'Edit Caseload Report'}
              </h2>
              <form onSubmit={handleCaseSubmit} className="space-y-4">
                
                {caseFormMode === 'add' ? (
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Pathogen Target</label>
                    <select
                      className={inputClass}
                      value={caseForm.virus_id}
                      onChange={e => setCaseForm({...caseForm, virus_id: e.target.value})}
                      disabled={caseFormMode === 'edit'}
                    >
                      {viruses.map(v => <option key={v.virus_id} value={v.virus_id}>{v.virus_name}</option>)}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Pathogen Target</label>
                    <p className="text-xs font-mono font-bold text-cyan-400 mt-1">{selectedCase?.virus_name}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Total Cumulative Cases</label>
                    <input className={inputClass} type="number" min="0" value={caseForm.total_cases} onChange={e => setCaseForm({...caseForm, total_cases: Number(e.target.value)})} required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Active Case Count</label>
                    <input className={inputClass} type="number" min="0" value={caseForm.active_cases} onChange={e => setCaseForm({...caseForm, active_cases: Number(e.target.value)})} required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Recovered Patient Count</label>
                    <input className={inputClass} type="number" min="0" value={caseForm.recovered_cases} onChange={e => setCaseForm({...caseForm, recovered_cases: Number(e.target.value)})} required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Fatalities / Deaths</label>
                    <input className={inputClass} type="number" min="0" value={caseForm.deaths} onChange={e => setCaseForm({...caseForm, deaths: Number(e.target.value)})} required />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowCaseModal(false)} className={`px-3 py-1.5 rounded text-xs font-mono ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>CANCEL</button>
                  <button type="submit" className="px-4 py-1.5 rounded bg-cyber-primary text-white hover:bg-cyan-400 text-xs font-mono shadow-glow-cyan/20">COMMIT UPDATE</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Country Modal */}
      <AnimatePresence>
        {showCountryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md rounded-xl border p-6 relative ${isDark ? 'bg-cyber-card border-cyber-border' : 'bg-white border-slate-200 shadow-xl'}`}
            >
              <h2 className="text-sm font-bold font-mono uppercase tracking-wider mb-4 text-cyan-400 flex items-center gap-2">
                <Globe size={16} /> {countryFormMode === 'add' ? 'Register Monitored Region' : 'Edit Region Specifications'}
              </h2>
              <form onSubmit={handleCountrySubmit} className="space-y-4">
                
                <div>
                  <label className="text-[10px] uppercase font-mono opacity-60">Country Name</label>
                  <input className={inputClass} type="text" placeholder="E.g. France, Japan..." value={countryForm.country_name} onChange={e => setCountryForm({...countryForm, country_name: e.target.value})} required />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Continent</label>
                    <select className={inputClass} value={countryForm.continent} onChange={e => setCountryForm({...countryForm, continent: e.target.value})}>
                      <option value="Asia">Asia</option>
                      <option value="Europe">Europe</option>
                      <option value="North America">North America</option>
                      <option value="South America">South America</option>
                      <option value="Africa">Africa</option>
                      <option value="Oceania">Oceania</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Healthcare Index (%)</label>
                    <input className={inputClass} type="number" min="0" max="100" step="0.1" value={countryForm.healthcare_index} onChange={e => setCountryForm({...countryForm, healthcare_index: Number(e.target.value)})} required />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono opacity-60">Population</label>
                  <input className={inputClass} type="number" min="0" value={countryForm.population} onChange={e => setCountryForm({...countryForm, population: Number(e.target.value)})} required />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowCountryModal(false)} className={`px-3 py-1.5 rounded text-xs font-mono ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>CANCEL</button>
                  <button type="submit" className="px-4 py-1.5 rounded bg-cyber-primary text-white hover:bg-cyan-400 text-xs font-mono shadow-glow-cyan/20">COMMIT DATA</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CountryAnalyticsPage;
