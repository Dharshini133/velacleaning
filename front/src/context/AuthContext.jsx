import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('vc_token') || sessionStorage.getItem('vc_token');
    if (!token) return setLoading(false);
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => clear()).finally(() => setLoading(false));
  }, []);

  const clear = () => { localStorage.removeItem('vc_token'); sessionStorage.removeItem('vc_token'); setUser(null); };

  const saveSession = (token, u, remember = true) => {
    clear();
    (remember ? localStorage : sessionStorage).setItem('vc_token', token);
    setUser(u);
  };

  const login = async (email, password, role, remember) => {
    const { data } = await api.post('/auth/login', { email, password, role, remember });
    saveSession(data.token, data.user, remember);
    return data.user;
  };

  return <AuthContext.Provider value={{ user, loading, login, saveSession,updateUser: setUser, logout: clear }}>{children}</AuthContext.Provider>;
}
