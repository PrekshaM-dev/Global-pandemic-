import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import HomePage from '../pages/HomePage';
import AnalyticsPage from '../pages/AnalyticsPage';
import VirusesPage from '../pages/VirusesPage';
import CountryAnalyticsPage from '../pages/CountryAnalyticsPage';
import AdminPanel from '../pages/AdminPanel';
import UserProfile from '../pages/UserProfile';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import { useAuth } from '../context/AuthContext';

// Protected Route components
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-bg text-cyber-primary font-mono text-sm">
        <span className="w-6 h-6 border-2 border-cyber-primary/30 border-t-cyber-primary rounded-full animate-spin mr-2" />
        LOADING SYSTEM METRICS...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Main app routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="dashboard" element={<AnalyticsPage />} />
        <Route path="viruses" element={<VirusesPage />} />
        <Route path="countries" element={<CountryAnalyticsPage />} />
        
        {/* Protected profile route */}
        <Route 
          path="profile" 
          element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          } 
        />

        {/* Protected admin route */}
        <Route 
          path="admin" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminPanel />
            </ProtectedRoute>
          } 
        />

        {/* Catch-all 404 inside layout */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
