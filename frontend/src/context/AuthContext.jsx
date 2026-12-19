import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/services.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until we know if a session exists

  // On first load, ask the server "who am I?" using the cookie.
  useEffect(() => {
    authApi.me().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (creds) => { const u = await authApi.login(creds); setUser(u); return u; }, []);
  const register = useCallback(async (data) => { const u = await authApi.register(data); setUser(u); return u; }, []);
  const logout = useCallback(async () => { await authApi.logout().catch(() => {}); setUser(null); }, []);
  const updateProfile = useCallback(async (data) => { const u = await authApi.updateProfile(data); setUser(u); return u; }, []);

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: !!user, isAdmin: user?.role === 'admin', login, register, logout, updateProfile }),
    [user, loading, login, register, logout, updateProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
