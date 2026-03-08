'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Cookies from 'js-cookie';
import { User } from '@/types';

// ─── Shape of the context ─────────────────────────────────────────────────────
interface AuthContextType {
  user: User | null;        // null means not logged in
  setAuth: (user: User, token: string) => void;  // call this after login/register
  logout: () => void;
  isLoading: boolean;       // true while checking cookies on page load
}

// ─── Create the context ───────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────
// Wrap your whole app in this so every page can access auth state
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first load, check if user is already logged in (from cookies)
  useEffect(() => {
    const savedToken = Cookies.get('token');
    const savedUser  = Cookies.get('user');

    if (savedToken && savedUser) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(JSON.parse(savedUser));
      } catch {
        // Cookie was corrupted — clear everything
        Cookies.remove('token');
        Cookies.remove('user');
      }
    }

    setIsLoading(false); // done checking
  }, []);

  // Call this after a successful login or register
  const setAuth = (user: User, token: string) => {
    Cookies.set('token', token, { expires: 7 }); // expires in 7 days
    Cookies.set('user', JSON.stringify(user), { expires: 7 });
    setUser(user);
  };

  // Call this when the user clicks logout
  const logout = () => {
    Cookies.remove('token');
    Cookies.remove('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setAuth, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
// Use this in any component: const { user, logout } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}