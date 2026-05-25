import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useTheme } from '../context/ThemeContext';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isDark } = useTheme();

  return (
    <div className={`min-h-screen flex ${isDark ? 'bg-cyber-bg' : 'bg-slate-100'}`}>
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      {/* Main content area — offset for sidebar on large screens */}
      <div className="flex-1 flex flex-col lg:ml-64 min-h-screen">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
        <footer className={`text-center py-4 text-xs font-mono opacity-40 border-t ${isDark ? 'border-cyber-border' : 'border-slate-200'}`}>
          © 2025 Global Pandemic & Virus Spread Monitoring System — DBMS Student Project
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
