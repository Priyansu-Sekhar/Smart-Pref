import React, { createContext, useContext, useState, useEffect } from 'react';
import { storage } from '../services/storage';
import {
  authRegisterApi,
  authLoginApi,
  authLogoutApi,
  authMeApi,
  authUpdateProfileApi,
  authChangePasswordApi
} from '../services/api';

const AuthContext = createContext();

export const DEMO_USER = {
  name: 'Demo Student',
  email: 'demo@smart-perf.edu',
  age: 20,
  major: 'STEM',
  currentYear: '3rd Year',
  joinedDate: 'Demo Session',
  tagline: 'Exploring Smart-Perf AI prediction engine'
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => storage.getSession());
  const user = session?.user || null;
  const isAuthenticated = Boolean(session?.token && user);

  // Validate active FastAPI bearer token on mount if backend is online
  useEffect(() => {
    if (!session?.token || session.source !== 'fastapi') return undefined;
    let active = true;
    authMeApi(session.token)
      .then((res) => {
        if (active && res?.user) {
          const refreshed = { ...session, user: res.user };
          storage.setSession(refreshed);
          setSession(refreshed);
          storage.syncFromServer(session.token, res.user.email);
        }
      })
      .catch((err) => {
        // Clear expired/revoked token if backend explicitly returned 401
        if (active && err.isHttpError && err.status === 401) {
          storage.clearSession();
          setSession(null);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const register = async (userData) => {
    try {
      const data = await authRegisterApi({
        fullName: userData.fullName,
        email: userData.email,
        password: userData.password,
        age: parseInt(userData.age, 10) || 20,
        major: userData.major || 'STEM',
        currentYear: userData.currentYear || '2nd Year',
      });
      const nextSession = { token: data.token, user: data.user, source: 'fastapi', isDemo: false };
      storage.setSession(nextSession);
      setSession(nextSession);
      await storage.syncFromServer(data.token, data.user.email);
      return { ok: true, user: data.user };
    } catch (err) {
      if (err.isHttpError) {
        return { ok: false, error: err.message };
      }
      // Backend offline -> register in client account registry
      try {
        const local = await storage.registerLocalAccount(userData);
        const nextSession = { token: local.token, user: local.user, source: 'local', isDemo: false };
        storage.setSession(nextSession);
        setSession(nextSession);
        return { ok: true, user: local.user };
      } catch (localErr) {
        return { ok: false, error: localErr.message };
      }
    }
  };

  const login = async (email, password) => {
    try {
      const data = await authLoginApi(email, password);
      const nextSession = { token: data.token, user: data.user, source: 'fastapi', isDemo: false };
      storage.setSession(nextSession);
      setSession(nextSession);
      await storage.syncFromServer(data.token, data.user.email);
      return { ok: true, user: data.user };
    } catch (err) {
      if (err.isHttpError) {
        return { ok: false, error: err.message };
      }
      // Backend offline -> verify against registered local accounts
      try {
        const local = await storage.loginLocalAccount(email, password);
        const nextSession = { token: local.token, user: local.user, source: 'local', isDemo: false };
        storage.setSession(nextSession);
        setSession(nextSession);
        return { ok: true, user: local.user };
      } catch (localErr) {
        return { ok: false, error: localErr.message };
      }
    }
  };

  const loginAsDemo = () => {
    const nextSession = {
      token: `demo-${Date.now()}`,
      user: DEMO_USER,
      source: 'demo',
      isDemo: true,
    };
    storage.setSession(nextSession);
    setSession(nextSession);
    return { ok: true, user: DEMO_USER };
  };

  const logout = async () => {
    const activeToken = session?.token;
    const isFastApi = session?.source === 'fastapi';
    storage.clearSession();
    setSession(null);
    if (isFastApi && activeToken) {
      try {
        await authLogoutApi(activeToken);
      } catch {
        // Ignore network errors during logout cleanup
      }
    }
  };

  const updateProfile = async (updatedFields) => {
    if (!session || !user) return { ok: false, error: 'Not signed in.' };
    const { password: _ignore, ...safeFields } = updatedFields || {};

    if (session.source === 'fastapi' && session.token) {
      try {
        const res = await authUpdateProfileApi(session.token, safeFields);
        const nextSession = { ...session, user: res.user };
        storage.setSession(nextSession);
        setSession(nextSession);
        return { ok: true, user: res.user };
      } catch (err) {
        if (err.isHttpError) {
          return { ok: false, error: err.message };
        }
      }
    }

    const updatedUser =
      session.source === 'local'
        ? storage.updateLocalAccountProfile(user.email, safeFields) || { ...user, ...safeFields }
        : { ...user, ...safeFields };
    const nextSession = { ...session, user: updatedUser };
    storage.setSession(nextSession);
    setSession(nextSession);
    return { ok: true, user: updatedUser };
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!session || !user) return { ok: false, error: 'Not signed in.' };
    if (session.isDemo) {
      return { ok: false, error: 'Demo guest sessions cannot change password. Register a personal account.' };
    }

    if (session.source === 'fastapi' && session.token) {
      try {
        await authChangePasswordApi(session.token, currentPassword, newPassword);
        return { ok: true };
      } catch (err) {
        if (err.isHttpError) {
          return { ok: false, error: err.message };
        }
      }
    }

    try {
      await storage.changeLocalAccountPassword(user.email, currentPassword, newPassword);
      return { ok: true };
    } catch (localErr) {
      return { ok: false, error: localErr.message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAuthenticated,
        login,
        loginAsDemo,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
