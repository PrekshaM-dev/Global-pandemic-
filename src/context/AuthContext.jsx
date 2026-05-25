import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [bookmarks, setBookmarks] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);

  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          localStorage.setItem('token', token);
          const currentUser = await apiService.getMe();
          if (currentUser) {
            setUser(currentUser);
            localStorage.setItem('user', JSON.stringify(currentUser));
            // Load user data
            loadUserData();
          } else {
            handleLogout();
          }
        } catch (error) {
          console.error("Auth initialization failed:", error);
          // If network is online but token invalid, clear
          if (error.response && error.response.status === 401) {
            handleLogout();
          } else {
            // Server offline but token exists: load cached user
            const cachedUser = localStorage.getItem('user');
            if (cachedUser) {
              setUser(JSON.parse(cachedUser));
              loadUserData();
            }
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token]);

  const loadUserData = async () => {
    try {
      const bMarks = await apiService.getBookmarks();
      const sHist = await apiService.getSearchHistory();
      setBookmarks(bMarks || []);
      setSearchHistory(sHist || []);
    } catch (e) {
      console.error("Failed to load user statistics:", e);
    }
  };

  const handleLogin = async (email, password) => {
    setLoading(true);
    try {
      const data = await apiService.login({ email, password });
      setToken(data.access_token);
      setUser(data.user);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setLoading(false);
      return data.user;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const handleRegister = async (name, email, password, role = "user") => {
    setLoading(true);
    try {
      const newUser = await apiService.register({ name, email, password, role });
      setLoading(false);
      return newUser;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setBookmarks([]);
    setSearchHistory([]);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('bookmarks');
    localStorage.removeItem('search_history');
  };

  const toggleBookmark = async (virusId) => {
    if (!user) return;
    const isBookmarked = bookmarks.some(b => b.virus_id === virusId);
    try {
      if (isBookmarked) {
        await apiService.removeBookmark(virusId);
        setBookmarks(prev => prev.filter(b => b.virus_id !== virusId));
      } else {
        await apiService.addBookmark(virusId);
        // Refresh bookmarks
        const updated = await apiService.getBookmarks();
        setBookmarks(updated || []);
      }
    } catch (e) {
      console.error("Error toggling bookmark:", e);
    }
  };

  const recordSearch = async (keyword) => {
    if (!user || !keyword.trim()) return;
    try {
      await apiService.addSearchHistory(keyword);
      const updated = await apiService.getSearchHistory();
      setSearchHistory(updated || []);
    } catch (e) {
      console.error("Error saving search term:", e);
    }
  };

  const isAdmin = user && user.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isAdmin,
      bookmarks,
      searchHistory,
      login: handleLogin,
      register: handleRegister,
      logout: handleLogout,
      toggleBookmark,
      recordSearch,
      refreshUserData: loadUserData
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
