import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Search, ShieldAlert } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ toggleSidebar }) => {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <header className={`sticky top-0 z-30 h-16 flex items-center justify-between px-4 md:px-6 border-b backdrop-blur-md
      ${isDark ? 'bg-cyber-bg/80 border-cyber-border' : 'bg-white/80 border-slate-200'}`}>
      
      {/* Left: Hamburger + Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className={`p-2 rounded-lg lg:hidden ${isDark ? 'hover:bg-cyber-card' : 'hover:bg-slate-100'}`}
        >
          <Menu size={20} />
        </button>
        <div className="hidden md:flex items-center gap-2">
          <ShieldAlert size={18} className="text-cyber-primary" />
          <span className={`text-sm font-semibold font-mono ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            GLOBAL PANDEMIC MONITOR
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/15 text-green-400 border border-green-500/30 font-mono animate-pulse">
            ● LIVE
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/viruses')}
          className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border transition-all
            ${isDark 
              ? 'border-cyber-border hover:border-cyber-primary/50 text-slate-400 hover:text-cyber-primary' 
              : 'border-slate-200 hover:border-cyber-secondary/50 text-slate-500 hover:text-cyber-secondary'}`}
        >
          <Search size={13} />
          Search viruses...
        </button>

        <button className={`relative p-2 rounded-lg ${isDark ? 'hover:bg-cyber-card' : 'hover:bg-slate-100'}`}>
          <Bell size={18} className="text-slate-400" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        </button>

        {user ? (
          <button
            onClick={() => navigate('/profile')}
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyber-primary to-cyber-accent flex items-center justify-center text-white font-bold text-sm shadow-glow-cyan/20"
          >
            {user.name.charAt(0).toUpperCase()}
          </button>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyber-primary hover:bg-cyan-400 text-white transition-all shadow-glow-cyan/20"
          >
            Login
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
