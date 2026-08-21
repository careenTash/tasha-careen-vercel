'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface User {
  id: string;
  email: string;
}

interface AppContextType {
  user: User | null;
  jwtToken: string | null;
  isConnected: boolean;
  balance: Record<string, unknown> | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  connectDeriv: () => void;
  disconnectDeriv: () => void;
  setBalance: (balance: Record<string, unknown> | null) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [balance, setBalanceState] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const storedJwt = sessionStorage.getItem('jwt');
    const storedUser = sessionStorage.getItem('user');
    const storedConnected = sessionStorage.getItem('derivConnected');

    if (storedJwt) {
      setJwtToken(storedJwt);
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser) as User);
      } catch {
        sessionStorage.removeItem('user');
      }
    }

    if (storedConnected === 'true') {
      setIsConnected(true);
    }
  }, []);

  const login = useCallback((token: string, nextUser: User) => {
    setJwtToken(token);
    setUser(nextUser);

    if (typeof window !== 'undefined') {
      sessionStorage.setItem('jwt', token);
      sessionStorage.setItem('user', JSON.stringify(nextUser));
    }
  }, []);

  const logout = useCallback(() => {
    setJwtToken(null);
    setUser(null);
    setIsConnected(false);
    setBalanceState(null);

    if (typeof window !== 'undefined') {
      sessionStorage.clear();
    }
  }, []);

  const connectDeriv = useCallback(() => {
    setIsConnected(true);

    if (typeof window !== 'undefined') {
      sessionStorage.setItem('derivConnected', 'true');
    }
  }, []);

  const disconnectDeriv = useCallback(() => {
    setIsConnected(false);
    setBalanceState(null);

    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('derivConnected');
    }
  }, []);

  const setBalance = useCallback((nextBalance: Record<string, unknown> | null) => {
    setBalanceState(nextBalance);
  }, []);

  const value = useMemo(
    () => ({
      user,
      jwtToken,
      isConnected,
      balance,
      login,
      logout,
      connectDeriv,
      disconnectDeriv,
      setBalance,
    }),
    [balance, connectDeriv, disconnectDeriv, isConnected, jwtToken, login, logout, setBalance, user],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }

  return context;
}
