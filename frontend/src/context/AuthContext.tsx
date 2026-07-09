import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

export type Role = 'student' | 'manager' | 'admin';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  verificationStatus: 'pending' | 'verified' | 'suspended';
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (data: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    role: Role;
  }) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('stazy_user');
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  const persist = (token: string, u: AuthUser) => {
    localStorage.setItem('stazy_token', token);
    localStorage.setItem('stazy_user', JSON.stringify(u));
    setUser(u);
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.accessToken, data.user);
    return data.user as AuthUser;
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    role: Role;
  }) => {
    const { data } = await api.post('/auth/register', payload);
    persist(data.accessToken, data.user);
    return data.user as AuthUser;
  };

  const logout = () => {
    localStorage.removeItem('stazy_token');
    localStorage.removeItem('stazy_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
