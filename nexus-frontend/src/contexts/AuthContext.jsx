import { createContext, useContext, useEffect, useState } from 'react';
import api, { setAccessToken } from '../lib/api.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/api/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    if (data.twoFactorRequired) return { twoFactorRequired: true, userId: data.userId };
    setAccessToken(data.accessToken);
    setUser(data.user);
    return { twoFactorRequired: false };
  };

  const verify2FA = async (userId, code) => {
    const { data } = await api.post('/api/auth/2fa/verify', { userId, code });
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const register = async (payload) => {
    const { data } = await api.post('/api/auth/register', payload);
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const logout = async () => {
    try { await api.post('/api/auth/logout'); } catch {}
    setAccessToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const { data } = await api.get('/api/auth/me');
    setUser(data.user);
  };

  return (
    <AuthCtx.Provider value={{ user, loading, login, verify2FA, register, logout, refreshUser }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
