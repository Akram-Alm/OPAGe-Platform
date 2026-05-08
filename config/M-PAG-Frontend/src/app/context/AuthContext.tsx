import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, type User, type UserRole } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  quickLogin: (role: UserRole) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check session on mount
  useEffect(() => {
    authApi.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const user = await authApi.login(username, password);
      setUser(user);
      return true;
    } catch {
      return false;
    }
  };

  // Quick login for demo purposes
  const quickLogin = async (role: UserRole): Promise<boolean> => {
    const credentials: Record<UserRole, { username: string; password: string }> = {
      administrateur:    { username: 'admin',        password: 'password' },
      responsable_risques: { username: 'risk_manager', password: 'password' },
      responsable_org:   { username: 'manager',      password: 'password' },
      auditeur:          { username: 'auditor',      password: 'password' },
      decideur:          { username: 'decider',      password: 'password' },
      observateur:       { username: 'observer',     password: 'password' },
    };
    const cred = credentials[role];
    return login(cred.username, cred.password);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch { /* ignore */ }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, quickLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
