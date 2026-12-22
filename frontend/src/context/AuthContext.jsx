/* oxlint-disable react/only-export-components */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginApi, registerApi, getMeApi } from '../api/auth';

const AuthContext = createContext(null);

export const DEMO_ACCOUNTS = {
  CITIZEN: { email: 'citizen@newindia.gov.in', password: 'password123', name: 'Aarav Sharma' },
  OFFICER: { email: 'officer.pwd@newindia.gov.in', password: 'password123', name: 'Rajesh Verma (PWD)' },
  VERIFIER: { email: 'verifier.zone1@newindia.gov.in', password: 'password123', name: 'Kavita Singh' },
  COMMUNITY: { email: 'community@newindia.gov.in', password: 'password123', name: 'Green Odisha Volunteers' },
  ADMIN: { email: 'admin@newindia.gov.in', password: 'password123', name: 'Administrator' },
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('pvi_token') || null);
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('pvi_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  const fetchAndSaveProfile = useCallback(async () => {
    const profile = await getMeApi();
    if (profile && profile.email) {
      setUser(profile);
      localStorage.setItem('pvi_user', JSON.stringify(profile));
      return profile;
    }
    return null;
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    getMeApi()
      .then((profile) => {
        if (active && profile && profile.email) {
          setUser(profile);
          localStorage.setItem('pvi_user', JSON.stringify(profile));
        }
      })
      .catch((err) => {
        if (active && (err.status === 401 || err.status === 403)) {
          setToken(null);
          setUser(null);
          localStorage.removeItem('pvi_token');
          localStorage.removeItem('pvi_user');
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await loginApi({ email, password });
      if (res?.token) {
        localStorage.setItem('pvi_token', res.token);
        setToken(res.token);
        const profile = await fetchAndSaveProfile();
        return { success: true, user: profile };
      }
      return { success: false, error: 'No authentication token returned' };
    } catch (err) {
      return { success: false, error: err.message || 'Login failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (fullName, email, password) => {
    setIsLoading(true);
    try {
      const res = await registerApi({ fullName, email, password });
      if (res?.token) {
        localStorage.setItem('pvi_token', res.token);
        setToken(res.token);
        const profile = await fetchAndSaveProfile();
        return { success: true, user: profile };
      }
      return { success: false, error: 'No authentication token returned' };
    } catch (err) {
      return { success: false, error: err.message || 'Registration failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithDemo = async (role) => {
    const acc = DEMO_ACCOUNTS[role];
    if (!acc) return { success: false, error: 'Unknown role' };
    return login(acc.email, acc.password);
  };

  const switchRole = async (newRole) => {
    return loginWithDemo(newRole);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('pvi_token');
    localStorage.removeItem('pvi_user');
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        loginWithDemo,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
