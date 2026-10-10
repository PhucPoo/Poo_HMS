import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type User = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatar?: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('poo_hms_token'),);
  const [user, setUser] = useState<User | null>(null);

  const login = (nextToken: string, nextUser: User) => {
    localStorage.setItem('poo_hms_token', nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  const logout = () => {
     localStorage.removeItem('poo_hms_token');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: !!token && !!user,
      login,
      logout,
    }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
