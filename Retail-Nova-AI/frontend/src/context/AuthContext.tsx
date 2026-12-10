import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';
import type { User } from '../types';

type AuthCtx = {
  user: User | null;
  token: string | null;
  login: (email:string, password:string) => Promise<void>;
  register: (payload:{email:string; fullName:string; password:string}) => Promise<void>;
  logout: () => void;
  ready: boolean;
};
const Ctx = createContext<AuthCtx>(null as any);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({children}:{children:React.ReactNode}){
  const [user, setUser] = useState<User|null>(null);
  const [token, setToken] = useState<string|null>(localStorage.getItem('rn_token'));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem('rn_token');
    if (!t) { setReady(true); return; }
    api.get('/auth/me').then(r => { setUser(r.data); setReady(true); })
      .catch(() => { localStorage.removeItem('rn_token'); setToken(null); setReady(true); });
  }, []);

  const login = async (email:string, password:string) => {
    const r = await api.post('/auth/login', {email, password});
    localStorage.setItem('rn_token', r.data.token);
    localStorage.setItem('rn_user', JSON.stringify(r.data));
    setToken(r.data.token);
    setUser({id:r.data.id, email:r.data.email, fullName:r.data.fullName, role:r.data.role});
  };
  const register = async (payload:{email:string; fullName:string; password:string}) => {
    const r = await api.post('/auth/register', payload);
    localStorage.setItem('rn_token', r.data.token);
    setToken(r.data.token);
    setUser({id:r.data.id, email:r.data.email, fullName:r.data.fullName, role:r.data.role});
  };
  const logout = () => { localStorage.removeItem('rn_token'); localStorage.removeItem('rn_user'); setToken(null); setUser(null); };

  return <Ctx.Provider value={{user, token, login, register, logout, ready}}>{children}</Ctx.Provider>;
}
