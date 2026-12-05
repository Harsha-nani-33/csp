import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [adminAccount, setAdminAccount] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshNotificationsCount = useCallback(async () => {
    const token = localStorage.getItem('solar_portal_token');
    if (!token) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.get('/notifications');
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // ignore silent notification badge failures
    }
  }, []);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('solar_portal_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      setProfile(res.data.profile || null);
      setAdminAccount(res.data.adminAccount || null);
      await refreshNotificationsCount();
    } catch {
      localStorage.removeItem('solar_portal_token');
      setUser(null);
      setProfile(null);
      setAdminAccount(null);
    } finally {
      setLoading(false);
    }
  }, [refreshNotificationsCount]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    localStorage.setItem('solar_portal_token', res.data.token);
    setUser(res.data.user);
    setProfile(res.data.profile || null);
    setAdminAccount(res.data.adminAccount || null);
    await refreshNotificationsCount();
    return res.data;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    localStorage.setItem('solar_portal_token', res.data.token);
    setUser(res.data.user);
    setProfile(res.data.profile || null);
    setAdminAccount(null);
    await refreshNotificationsCount();
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('solar_portal_token');
    setUser(null);
    setProfile(null);
    setAdminAccount(null);
    setUnreadCount(0);
  };

  const updateUserState = (updatedUser, updatedProfile) => {
    if (updatedUser) setUser(updatedUser);
    if (updatedProfile !== undefined) setProfile(updatedProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        adminAccount,
        unreadCount,
        loading,
        login,
        register,
        logout,
        loadSession,
        refreshNotificationsCount,
        updateUserState
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
