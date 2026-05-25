import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  User, Mail, Shield, Calendar, Bookmark, 
  Search, ExternalLink, Trash2, LogOut 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const UserProfile = () => {
  const { isDark } = useTheme();
  const { user, logout, bookmarks, searchHistory, toggleBookmark } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <User size={64} className="text-cyber-primary animate-pulse" />
        <h1 className="text-xl font-bold font-mono">SESSION UNAVAILABLE</h1>
        <p className={`text-xs max-w-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Please login to view your profile, manage pathogen bookmarks, and audit search histories.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-5 py-2 rounded bg-cyber-primary text-white hover:bg-cyan-400 font-mono text-xs shadow-glow-cyan/20 transition-all"
        >
          CONNECT ACCESS TERM
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Profile summary card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-xl border relative overflow-hidden ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}
      >
        <div className="absolute inset-0 grid-bg opacity-15 pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyber-primary to-cyber-accent flex items-center justify-center font-bold text-white text-3xl shadow-glow-cyan/20">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div className="text-center sm:text-left space-y-1.5 flex-1 min-w-0">
            <h1 className="text-xl font-bold font-mono tracking-wide">{user.name}</h1>
            <p className={`text-xs font-mono flex items-center justify-center sm:justify-start gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <Mail size={13} /> {user.email}
            </p>
            <div className="flex justify-center sm:justify-start items-center gap-2 flex-wrap text-[10px] font-mono">
              <span className="px-2 py-0.5 rounded bg-cyber-primary/10 border border-cyber-primary/25 text-cyber-primary flex items-center gap-1 uppercase">
                <Shield size={10} /> {user.role} Privilege
              </span>
              <span className={`px-2 py-0.5 rounded border flex items-center gap-1 ${isDark ? 'bg-slate-800/40 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                <Calendar size={10} /> Sync'd: {new Date(user.created_at || Date.now()).toLocaleDateString()}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded border border-red-500/20 text-red-500 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/50 text-xs font-mono font-bold transition-all flex items-center gap-1.5"
          >
            <LogOut size={13} /> DISCONNECT SESSION
          </button>
        </div>
      </motion.div>

      {/* Bookmarks and History sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Bookmarked pathogens */}
        <div className={`p-5 rounded-xl border ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <h2 className="text-xs font-bold font-mono uppercase tracking-wider mb-4 text-cyber-primary flex items-center gap-1.5">
            <Bookmark size={14} className="fill-cyber-primary text-cyber-primary" /> Bookmarked Pathogens ({bookmarks.length})
          </h2>

          <div className="space-y-2.5 max-h-[40vh] overflow-y-auto pr-1">
            {bookmarks.length > 0 ? (
              bookmarks.map((b) => (
                <div
                  key={b.bookmark_id}
                  className={`p-3 rounded-lg border flex items-center justify-between ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}
                >
                  <div>
                    <p className="text-xs font-bold font-mono text-cyan-400">{b.virus_name}</p>
                    <span className={`text-[9px] opacity-60 font-mono mt-0.5 block`}>Bookmarked {new Date(b.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/viruses`)}
                      className={`p-1.5 rounded hover:bg-slate-500/10 ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                      title="Inspect pathogen page"
                    >
                      <ExternalLink size={13} />
                    </button>
                    <button
                      onClick={() => toggleBookmark(b.virus_id)}
                      className="p-1.5 rounded hover:bg-red-500/15 text-red-400 hover:text-red-300 transition-colors"
                      title="Delete bookmark"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-xs font-mono opacity-50">No bookmarked pathogens.</p>
            )}
          </div>
        </div>

        {/* Search queries history */}
        <div className={`p-5 rounded-xl border ${isDark ? 'bg-cyber-card/70 border-cyber-border' : 'bg-white border-slate-200 shadow-md'}`}>
          <h2 className="text-xs font-bold font-mono uppercase tracking-wider mb-4 text-purple-400 flex items-center gap-1.5">
            <Search size={14} className="text-purple-400" /> Catalog Query Audit Logs ({searchHistory.length})
          </h2>

          <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
            {searchHistory.length > 0 ? (
              searchHistory.map((s) => (
                <div
                  key={s.search_id}
                  className={`p-3 rounded-lg border flex items-center justify-between font-mono text-xs ${isDark ? 'bg-cyber-cardLight/30 border-cyber-border/40' : 'bg-slate-50 border-slate-200'}`}
                >
                  <div className="truncate flex-1 pr-4">
                    <span className={`text-[10px] opacity-50 block`}>{new Date(s.searched_at).toLocaleString()}</span>
                    <span className="font-bold text-purple-400 font-mono mt-0.5 block truncate">"{s.search_keyword}"</span>
                  </div>

                  <button
                    onClick={() => navigate(`/viruses`)}
                    className={`p-1.5 rounded hover:bg-slate-500/10 flex-shrink-0 ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                    title="Audit Search"
                  >
                    <ExternalLink size={13} />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-xs font-mono opacity-50">No search logs audited.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default UserProfile;
