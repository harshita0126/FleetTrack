import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AUTH_KEY, authApi } from '../api';

const AuthContext = createContext(null);

function isExpired(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function readStored() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw);
    if (!stored?.token || isExpired(stored.token)) {
      localStorage.removeItem(AUTH_KEY);
      return null;
    }
    return stored;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // { token, userId, name, role } or null
  const [user, setUser] = useState(readStored);

  const save = useCallback((data) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(data));
    setUser(data);
    return data;
  }, []);

  const login = useCallback(async (credentials) => save(await authApi.login(credentials)), [save]);
  const register = useCallback(async (details) => save(await authApi.register(details)), [save]);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), isAdmin: user?.role === 'ADMIN', login, register, logout }),
    [user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
