/**
 * Authentication Context
 * Manages user authentication state and provides auth methods
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (token && storedUser) {
        try {
          // Verify token is still valid by fetching profile
          const profile = await authAPI.getProfile();
          setUser(profile);
          setIsAuthenticated(true);
          localStorage.setItem('user', JSON.stringify(profile));
        } catch (error) {
          // Token invalid, clear storage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  /**
   * Register a new user
   * @param {Object} userData - Registration data
   * @returns {Promise<Object>} Result object with success status and message
   */
  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      
      // Store token and user data (also set nexus_ keys for compatibility)
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify({
        id: response.id,
        name: response.name,
        email: response.email,
        role: response.role,
      }));
      localStorage.setItem('nexus_auth_token', response.token);
      localStorage.setItem('nexus_user_session', JSON.stringify({
        id: response.id,
        name: response.name,
        email: response.email,
        role: response.role,
      }));

      setUser({
        id: response.id,
        name: response.name,
        email: response.email,
        role: response.role,
      });
      setIsAuthenticated(true);

      return { success: true, message: 'Registration successful!' };
    } catch (error) {
      // Better error handling for network errors
      let message = 'Registration failed';
      
      if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK' || !error.response) {
        message = 'Cannot connect to server. Please make sure the backend server is running on port 5000.';
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      
      console.error('Registration error:', error);
      return { success: false, message };
    }
  };

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Result object with success status and message
   */
  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      
      // Store token and user data (also set nexus_ keys for compatibility)
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify({
        id: response.id,
        name: response.name,
        email: response.email,
        role: response.role,
      }));
      localStorage.setItem('nexus_auth_token', response.token);
      localStorage.setItem('nexus_user_session', JSON.stringify({
        id: response.id,
        name: response.name,
        email: response.email,
        role: response.role,
      }));

      setUser({
        id: response.id,
        name: response.name,
        email: response.email,
        role: response.role,
      });
      setIsAuthenticated(true);

      return { success: true, message: 'Login successful!' };
    } catch (error) {
      // Better error handling for network errors
      let message = 'Login failed';
      
      if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK' || !error.response) {
        message = 'Cannot connect to server. Please make sure the backend server is running on port 5000.';
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      
      console.error('Login error:', error);
      return { success: false, message };
    }
  };

  /**
   * Logout user
   */
  const logout = () => {
    // Clear both key formats for compatibility
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('nexus_auth_token');
    localStorage.removeItem('nexus_user_session');
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

