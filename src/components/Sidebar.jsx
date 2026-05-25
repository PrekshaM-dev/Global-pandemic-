import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Activity, 
  LayoutDashboard, 
  Globe, 
  ShieldAlert, 
  User, 
  LogIn, 
  LogOut, 
  Moon, 
  Sun,
  Menu,
  X,
  FileText
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const links = [
    { to: '/', label: 'Home', icon: Globe },
    { to: '/dashboard', label: 'Analytics Hub', icon: LayoutDashboard },
    { to: '/viruses', label: 'Virus Tracking', icon: Activity },
    { to: '/countries', label: 'Country Analytics', icon: FileText },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
    if (isOpen) toggleSidebar();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 border-r transition-transform duration-300 lg:translate-x-0 
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          ${isDark 
            ? 'bg-cyber-card/95 border-cyber-border text-slate-100' 
            : 'bg-white/95 border-slate-200 text-slate-800'
          }`}
      >
        {/* Header Branding */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-inherit">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { navigate('/'); if (isOpen) toggleSidebar(); }}>
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-cyber-primary to-cyber-accent text-white shadow-glow-cyan/20">
              <ShieldAlert size={18} />
            </div>
            <div>
              <span className="font-bold text-sm tracking-wider uppercase bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                BIO-MONITOR
              </span>
              <p className="text-[9px] opacity-60 font-mono">PANDEMIC INTEL v1.0</p>
            </div>
          </div>
          <button onClick={toggleSidebar} className="p-1 rounded-lg lg:hidden hover:bg-slate-500/10">
            <X size={20} />
          </button>
        </div>

        {/* User Account Quick Card */}
        <div className="p-4 mx-4 mt-6 rounded-xl border border-inherit bg-slate-500/5">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-cyber-primary/20 flex items-center justify-center font-bold text-cyber-primary border border-cyber-primary/30">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold truncate">{user.name}</p>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyber-primary/10 text-cyber-primary border border-cyber-primary/20">
                  {user.role}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-2">
              <p className="text-xs opacity-75 mb-2 font-medium">System is locked</p>
              <button 
                onClick={() => { navigate('/login'); if (isOpen) toggleSidebar(); }}
                className="w-full py-1.5 px-3 rounded-lg text-xs font-medium bg-cyber-primary hover:bg-cyber-primary/95 text-white flex items-center justify-center gap-2 transition-all shadow-glow-cyan/15"
              >
                <LogIn size={13} />
                Access Terminal
              </button>
            </div>
          )}
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 px-4 mt-6 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => { if (isOpen) toggleSidebar(); }}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
                    isActive 
                      ? isDark 
                        ? 'bg-cyber-primary/15 text-cyber-primary border-l-4 border-cyber-primary pl-3'
                        : 'bg-cyber-secondary/15 text-cyber-secondary border-l-4 border-cyber-secondary pl-3'
                      : 'hover:bg-slate-500/5 opacity-80 hover:opacity-100'
                  }`
                }
              >
                <Icon size={18} className="group-hover:scale-110 transition-transform" />
                {link.label}
              </NavLink>
            );
          })}

          {/* Admin Route (conditional) */}
          {user && isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => { if (isOpen) toggleSidebar(); }}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group border border-dashed border-red-500/20 mt-4 ${
                  isActive 
                    ? 'bg-red-500/10 text-red-500 border-l-4 border-red-500 pl-3'
                    : 'hover:bg-red-500/5 text-red-400 hover:text-red-500'
                }`
              }
            >
              <ShieldAlert size={18} />
              Admin Terminal
            </NavLink>
          )}

          {/* User Profile (conditional) */}
          {user && (
            <NavLink
              to="/profile"
              onClick={() => { if (isOpen) toggleSidebar(); }}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
                  isActive 
                    ? isDark 
                      ? 'bg-cyber-primary/15 text-cyber-primary border-l-4 border-cyber-primary pl-3'
                      : 'bg-cyber-secondary/15 text-cyber-secondary border-l-4 border-cyber-secondary pl-3'
                    : 'hover:bg-slate-500/5 opacity-80 hover:opacity-100'
                }`
              }
            >
              <User size={18} />
              My Profile
            </NavLink>
          )}
        </nav>

        {/* Footer Actions (Theme + LogOut) */}
        <div className="p-4 border-t border-inherit space-y-2">
          <button
            onClick={toggleTheme}
            className="flex items-center justify-between w-full px-4 py-2.5 rounded-lg text-xs font-medium hover:bg-slate-500/10 transition-all border border-inherit"
          >
            <span className="flex items-center gap-2">
              {isDark ? <Sun size={14} className="text-yellow-400" /> : <Moon size={14} className="text-indigo-600" />}
              {isDark ? 'Light Theme Mode' : 'Dark Theme Mode'}
            </span>
            <span className="text-[10px] opacity-60 font-mono">
              {isDark ? 'LIGHT' : 'DARK'}
            </span>
          </button>

          {user && (
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-xs font-medium text-red-500 hover:bg-red-500/10 transition-all"
            >
              <LogOut size={14} />
              Disconnect Session
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
