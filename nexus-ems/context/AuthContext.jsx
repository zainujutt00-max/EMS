import React, { createContext, useContext, useState, useEffect } from 'react';
import { Role } from '../types';
import { initializeData, backend } from '../services/mockData';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      // Initialize DB on first load
      initializeData();

      const storedUser = localStorage.getItem('nexus_user_session');
      const storedToken = localStorage.getItem('nexus_auth_token');

      if (storedToken) {
        // Validate token with backend; if invalid, clear local session
        try {
          const profile = await backend.getProfile();
          if (!mounted) return;
          setUser(profile);
          localStorage.setItem('nexus_user_session', JSON.stringify(profile));
        } catch (err) {
          localStorage.removeItem('nexus_user_session');
          localStorage.removeItem('nexus_auth_token');
          setUser(null);
        }
      } else if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (err) {
          // Invalid JSON in localStorage, clear it
          localStorage.removeItem('nexus_user_session');
          setUser(null);
        }
      }

      setIsLoading(false);
    };

    init();

    return () => { mounted = false; };
  }, []);

  const login = async (email, password) => {
    try {
      const { user, token } = await backend.login(email, password);

      setUser(user);
      // Persist session under both key names for compatibility with other frontends
      localStorage.setItem('nexus_user_session', JSON.stringify(user));
      localStorage.setItem('nexus_auth_token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      return { success: true };
    } catch (err) {
      console.error("Login failed", err);
      return { success: false, message: err.message || 'Login failed', status: err.status };
    }
  };

  const register = async (userData, password) => {
    try {
      const { user, token } = await backend.register(userData, password);

      setUser(user);
      // Persist session under both key names for compatibility
      localStorage.setItem('nexus_user_session', JSON.stringify(user));
      localStorage.setItem('nexus_auth_token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      return { success: true };
    } catch (err) {
      console.error("Registration failed", err);
      return { success: false, message: err.message || 'Registration failed', status: err.status };
    }
  };

  const logout = () => {
    setUser(null);
    // Clear both key formats for compatibility
    localStorage.removeItem('nexus_user_session');
    localStorage.removeItem('nexus_auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};