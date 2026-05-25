import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Search, Plus, Edit2, Trash2, Bookmark, 
  BookmarkCheck, PlusCircle, CheckCircle, ShieldAlert, 
  Calendar, ShieldCheck, Heart, AlertTriangle, Eye 
} from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LoadingSkeleton from '../components/UI/LoadingSkeleton';

const VirusesPage = () => {
  const { isDark } = useTheme();
  const { user, isAdmin, bookmarks, toggleBookmark, recordSearch } = useAuth();
  
  const [viruses, setViruses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedVirus, setSelectedVirus] = useState(null);
  const [virusDetail, setVirusDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Forms for admin
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [form, setForm] = useState({
    virus_name: '', virus_type: '', symptoms: '', 
    spread_method: '', severity_level: 'Medium', 
    prevention_methods: '', first_detected: '', description: ''
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      if (searchQuery.trim()) {
        recordSearch(searchQuery);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchViruses = async () => {
    setLoading(true);
    try {
      const data = await apiService.getViruses(debouncedSearch);
      setViruses(data || []);
      // If we already have a selected virus, refresh its details too
      if (selectedVirus) {
        fetchVirusDetail(selectedVirus.virus_id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchVirusDetail = async (id) => {
    setDetailLoading(true);
    try {
      const detail = await apiService.getVirusDetail(id);
      setVirusDetail(detail);
    } catch (e) {
      console.error(e);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchViruses();
  }, [debouncedSearch]);

  const handleSelectVirus = (virus) => {
    setSelectedVirus(virus);
    fetchVirusDetail(virus.virus_id);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.createVirus(form);
      setShowAddModal(false);
      resetForm();
      fetchViruses();
      alert('Virus registered successfully in database.');
    } catch (err) {
      alert('Failed to register virus: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.updateVirus(selectedVirus.virus_id, form);
      setShowEditModal(false);
      fetchViruses();
      // Reload details
      fetchVirusDetail(selectedVirus.virus_id);
      alert('Virus specifications updated successfully.');
    } catch (err) {
      alert('Failed to update virus specifications: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to purge this virus record? All related case histories and vaccine tables will be cascade affected.")) {
      try {
        await apiService.deleteVirus(id);
        setSelectedVirus(null);
        setVirusDetail(null);
        fetchViruses();
        alert('Virus purged successfully.');
      } catch (err) {
        alert('Purge failed: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  const resetForm = () => {
    setForm({
      virus_name: '', virus_type: '', symptoms: '', 
      spread_method: '', severity_level: 'Medium', 
      prevention_methods: '', first_detected: '', description: ''
    });
  };

  const openEditModal = () => {
    if (!selectedVirus) return;
    setForm({
      virus_name: selectedVirus.virus_name,
      virus_type: selectedVirus.virus_type,
      symptoms: selectedVirus.symptoms,
      spread_method: selectedVirus.spread_method,
      severity_level: selectedVirus.severity_level,
      prevention_methods: selectedVirus.prevention_methods,
      first_detected: selectedVirus.first_detected,
      description: selectedVirus.description
    });
    setShowEditModal(true);
  };

  const isBookmarked = (id) => bookmarks.some(b => b.virus_id === id);

  const inputClass = `w-full px-3 py-2 rounded border outline-none text-xs transition-all
    ${isDark 
      ? 'bg-cyber-cardLight border-cyber-border text-slate-200 focus:border-cyber-primary' 
      : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-cyber-secondary'}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      
      {/* Left side: List and search */}
      <div className="lg:col-span-1 space-y-4">
        <div className={`p-4 rounded-xl border ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-sm font-bold font-mono tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              🦠 OUTBREAK LOGS
            </h2>
            {user && isAdmin && (
              <button
                onClick={() => { resetForm(); setShowAddModal(true); }}
                className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded bg-cyber-primary text-white hover:bg-cyan-400 font-mono transition-all"
              >
                <Plus size={12} /> ADD NEW
              </button>
            )}
          </div>

          {/* Search bar */}
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              placeholder="Search catalog by name/type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-4 py-2 rounded-lg text-xs border outline-none font-mono ${
                isDark ? 'bg-cyber-cardLight border-cyber-border text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            />
          </div>

          {/* List items */}
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {loading ? (
              <LoadingSkeleton rows={4} type="virus-card" />
            ) : viruses.length > 0 ? (
              viruses.map((v) => {
                const isActive = selectedVirus?.virus_id === v.virus_id;
                const badgeColor = {
                  Critical: 'border-red-500/30 bg-red-500/10 text-red-400',
                  High: 'border-orange-500/30 bg-orange-500/10 text-orange-400',
                  Medium: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
                  Low: 'border-green-500/30 bg-green-500/10 text-green-400'
                }[v.severity_level] || 'text-slate-400 border-slate-700 bg-slate-800';

                return (
                  <div
                    key={v.virus_id}
                    onClick={() => handleSelectVirus(v)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:scale-[1.01] ${
                      isActive
                        ? isDark 
                          ? 'border-cyber-primary bg-cyber-primary/10 shadow-glow-cyan/15'
                          : 'border-cyber-secondary bg-cyber-secondary/10'
                        : isDark ? 'bg-cyber-cardLight/40 border-cyber-border/60 hover:bg-cyber-cardLight/70' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <p className="text-xs font-bold font-mono">{v.virus_name}</p>
                      <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${badgeColor}`}>
                        {v.severity_level}
                      </span>
                    </div>
                    <p className={`text-[10px] mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{v.virus_type}</p>
                    <div className="flex justify-between items-center mt-3 text-[9px] opacity-75 font-mono">
                      <span>📆 First Detected: {v.first_detected}</span>
                      {user && isBookmarked(v.virus_id) && <Bookmark size={11} className="text-cyber-primary fill-cyber-primary" />}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-center py-8 text-xs opacity-50 font-mono">No matching records.</p>
            )}
          </div>
        </div>
      </div>

      {/* Right side: Detailed Analysis */}
      <div className="lg:col-span-2">
        {selectedVirus ? (
          <div className={`rounded-xl border p-6 space-y-6 ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-inherit">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h2 className="text-xl font-bold font-mono tracking-wide">{selectedVirus.virus_name}</h2>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-mono border ${
                    {
                      Critical: 'border-red-500/30 text-red-400 bg-red-500/10',
                      High: 'border-orange-500/30 text-orange-400 bg-orange-500/10',
                      Medium: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
                      Low: 'border-green-500/30 text-green-400 bg-green-500/10'
                    }[selectedVirus.severity_level]
                  }`}>
                    {selectedVirus.severity_level} Severity
                  </span>
                </div>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{selectedVirus.virus_type}</p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {user && (
                  <button
                    onClick={() => toggleBookmark(selectedVirus.virus_id)}
                    className={`p-2 rounded-lg border transition-all ${
                      isBookmarked(selectedVirus.virus_id)
                        ? 'border-cyber-primary/50 text-cyber-primary bg-cyber-primary/10'
                        : isDark ? 'border-cyber-border text-slate-400 hover:text-slate-200' : 'border-slate-200 text-slate-500 hover:text-slate-700'
                    }`}
                    title={isBookmarked(selectedVirus.virus_id) ? "Remove Bookmark" : "Bookmark Virus"}
                  >
                    {isBookmarked(selectedVirus.virus_id) ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  </button>
                )}
                {user && isAdmin && (
                  <>
                    <button
                      onClick={openEditModal}
                      className={`p-2 rounded-lg border transition-all ${isDark ? 'border-cyber-border text-slate-400 hover:text-cyan-400 hover:border-cyan-400/50' : 'border-slate-200 text-slate-500 hover:text-cyber-secondary hover:border-cyber-secondary/50'}`}
                      title="Edit Virus"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(selectedVirus.virus_id)}
                      className="p-2 rounded-lg border border-red-500/20 text-red-400 hover:text-red-300 hover:bg-red-500/10 hover:border-red-500/50 transition-all"
                      title="Purge Virus"
                    >
                      <Trash2 size={15} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* General Specs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`p-3 rounded-lg border font-mono ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}>
                <p className="text-[10px] uppercase opacity-50 mb-1">Transmission Vector</p>
                <p className="text-xs font-semibold">{selectedVirus.spread_method}</p>
              </div>
              <div className={`p-3 rounded-lg border font-mono ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}>
                <p className="text-[10px] uppercase opacity-50 mb-1">First Detection Date</p>
                <p className="text-xs font-semibold">{selectedVirus.first_detected}</p>
              </div>
              <div className={`p-3 rounded-lg border font-mono ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}>
                <p className="text-[10px] uppercase opacity-50 mb-1">Taxonomic Type</p>
                <p className="text-xs font-semibold">{selectedVirus.virus_type}</p>
              </div>
            </div>

            {/* Description & Symptoms */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono opacity-80 mb-1.5">Description</h3>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{selectedVirus.description}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider font-mono opacity-80 mb-1.5">Symptoms Profile</h3>
                  <div className={`p-3 rounded-lg border text-xs leading-relaxed ${isDark ? 'bg-cyber-cardLight/20 border-cyber-border/30 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                    {selectedVirus.symptoms}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider font-mono opacity-80 mb-1.5">Prevention Protocols</h3>
                  <div className={`p-3 rounded-lg border text-xs leading-relaxed ${isDark ? 'bg-cyber-cardLight/20 border-cyber-border/30 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                    {selectedVirus.prevention_methods}
                  </div>
                </div>
              </div>
            </div>

            {/* Relational database views (Vaccines + Case Totals) */}
            {detailLoading ? (
              <LoadingSkeleton rows={2} type="table" />
            ) : virusDetail ? (
              <div className="space-y-6 pt-4 border-t border-inherit">
                
                {/* Global stats aggregated */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider font-mono opacity-80 mb-3">🌎 Aggregated Global Database Impact</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 rounded border border-cyan-500/25 bg-cyan-500/5 font-mono text-center">
                      <p className="text-[9px] opacity-60">Total Cases</p>
                      <p className="text-sm font-bold text-cyan-400 mt-1">{virusDetail.cases_summary?.total_cases.toLocaleString()}</p>
                    </div>
                    <div className="p-3 rounded border border-orange-500/25 bg-orange-500/5 font-mono text-center">
                      <p className="text-[9px] opacity-60">Active Cases</p>
                      <p className="text-sm font-bold text-orange-400 mt-1">{virusDetail.cases_summary?.active_cases.toLocaleString()}</p>
                    </div>
                    <div className="p-3 rounded border border-green-500/25 bg-green-500/5 font-mono text-center">
                      <p className="text-[9px] opacity-60">Recovered</p>
                      <p className="text-sm font-bold text-green-400 mt-1">{virusDetail.cases_summary?.recovered_cases.toLocaleString()}</p>
                    </div>
                    <div className="p-3 rounded border border-red-500/25 bg-red-500/5 font-mono text-center">
                      <p className="text-[9px] opacity-60">Deaths</p>
                      <p className="text-sm font-bold text-red-400 mt-1">{virusDetail.cases_summary?.deaths.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Vaccines Joins */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider font-mono opacity-80 mb-3">💉 Registered Therapeutics & Vaccines (Relational Join)</h3>
                  {virusDetail.vaccines && virusDetail.vaccines.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className={`border-b ${isDark ? 'border-cyber-border text-slate-400' : 'border-slate-200 text-slate-500'} font-mono uppercase tracking-wider`}>
                            <th className="py-2 px-3">Vaccine Name</th>
                            <th className="py-2 px-3">Manufacturer</th>
                            <th className="py-2 px-3 text-center">Doses</th>
                            <th className="py-2 px-3 text-right">Effectiveness</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-inherit">
                          {virusDetail.vaccines.map((v) => (
                            <tr key={v.vaccine_id} className={`hover:bg-slate-500/5 transition-colors ${isDark ? 'border-b border-cyber-border/40' : 'border-b border-slate-100'}`}>
                              <td className="py-2.5 px-3 font-semibold text-cyan-400">{v.vaccine_name}</td>
                              <td className="py-2.5 px-3">{v.manufacturer}</td>
                              <td className="py-2.5 px-3 text-center font-mono">{v.doses_required}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-green-400 font-bold">{v.effectiveness}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className={`text-xs py-3 text-center rounded border border-dashed font-mono ${isDark ? 'border-cyber-border text-slate-500' : 'border-slate-200 text-slate-400'}`}>
                      No vaccination or therapeutic records found matching this virus target.
                    </p>
                  )}
                </div>

              </div>
            ) : null}
          </div>
        ) : (
          <div className={`h-[60vh] flex flex-col items-center justify-center rounded-xl border border-dashed ${isDark ? 'border-cyber-border/60 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
            <Activity size={48} className="opacity-30 mb-2 animate-pulse" />
            <p className="text-xs font-mono">Select a virus from the outbreak logs for detailed analysis.</p>
          </div>
        )}
      </div>

      {/* Add Virus Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-lg rounded-xl border p-6 relative ${isDark ? 'bg-cyber-card border-cyber-border' : 'bg-white border-slate-200 shadow-xl'}`}
            >
              <h2 className="text-sm font-bold font-mono uppercase tracking-wider mb-4 text-cyan-400 flex items-center gap-2">
                <PlusCircle size={16} /> Register New Pathogen
              </h2>
              <form onSubmit={handleAddSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Virus Name</label>
                    <input className={inputClass} type="text" placeholder="COVID-19, Dengue..." value={form.virus_name} onChange={e => setForm({...form, virus_name: e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Taxonomic Type</label>
                    <input className={inputClass} type="text" placeholder="RNA Coronavirus, Flavivirus..." value={form.virus_type} onChange={e => setForm({...form, virus_type: e.target.value})} required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">First Detected</label>
                    <input className={inputClass} type="date" value={form.first_detected} onChange={e => setForm({...form, first_detected: e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Severity Level</label>
                    <select className={inputClass} value={form.severity_level} onChange={e => setForm({...form, severity_level: e.target.value})}>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono opacity-60">Transmission Method</label>
                  <input className={inputClass} type="text" placeholder="Airborne, Vectors, Fluid contact..." value={form.spread_method} onChange={e => setForm({...form, spread_method: e.target.value})} required />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono opacity-60">Pathogen Description</label>
                  <textarea className={`${inputClass} h-16 resize-none`} placeholder="Detailed history, discovery notes..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Symptom Indicators</label>
                    <textarea className={`${inputClass} h-12 resize-none`} placeholder="Fever, Cough, Rashes..." value={form.symptoms} onChange={e => setForm({...form, symptoms: e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Prevention Protocols</label>
                    <textarea className={`${inputClass} h-12 resize-none`} placeholder="Masks, Sanitizers, Quarantine..." value={form.prevention_methods} onChange={e => setForm({...form, prevention_methods: e.target.value})} required />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className={`px-3 py-1.5 rounded text-xs font-mono ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>CANCEL</button>
                  <button type="submit" className="px-4 py-1.5 rounded bg-cyber-primary text-white hover:bg-cyan-400 text-xs font-mono shadow-glow-cyan/20">COMMIT INSERT</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Virus Modal */}
      <AnimatePresence>
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-lg rounded-xl border p-6 relative ${isDark ? 'bg-cyber-card border-cyber-border' : 'bg-white border-slate-200 shadow-xl'}`}
            >
              <h2 className="text-sm font-bold font-mono uppercase tracking-wider mb-4 text-cyan-400 flex items-center gap-2">
                <Edit2 size={16} /> Modify Pathogen Specs
              </h2>
              <form onSubmit={handleEditSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Virus Name</label>
                    <input className={inputClass} type="text" value={form.virus_name} onChange={e => setForm({...form, virus_name: e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Taxonomic Type</label>
                    <input className={inputClass} type="text" value={form.virus_type} onChange={e => setForm({...form, virus_type: e.target.value})} required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">First Detected</label>
                    <input className={inputClass} type="date" value={form.first_detected} onChange={e => setForm({...form, first_detected: e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Severity Level</label>
                    <select className={inputClass} value={form.severity_level} onChange={e => setForm({...form, severity_level: e.target.value})}>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono opacity-60">Transmission Method</label>
                  <input className={inputClass} type="text" value={form.spread_method} onChange={e => setForm({...form, spread_method: e.target.value})} required />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono opacity-60">Pathogen Description</label>
                  <textarea className={`${inputClass} h-16 resize-none`} value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Symptom Indicators</label>
                    <textarea className={`${inputClass} h-12 resize-none`} value={form.symptoms} onChange={e => setForm({...form, symptoms: e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-60">Prevention Protocols</label>
                    <textarea className={`${inputClass} h-12 resize-none`} value={form.prevention_methods} onChange={e => setForm({...form, prevention_methods: e.target.value})} required />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowEditModal(false)} className={`px-3 py-1.5 rounded text-xs font-mono ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>CANCEL</button>
                  <button type="submit" className="px-4 py-1.5 rounded bg-cyber-primary text-white hover:bg-cyan-400 text-xs font-mono shadow-glow-cyan/20">COMMIT UPDATE</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VirusesPage;
