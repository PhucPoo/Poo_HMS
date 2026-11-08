import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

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
  healthProfileComplete: boolean | null;
  login: (token: string, user: User) => void;
  updateUser: (user: Partial<User>) => void;
  setHealthProfileComplete: (complete: boolean) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('poo_hms_token'),);
  const [user, setUser] = useState<User | null>(null);
  const [healthProfileComplete, setHealthProfileComplete] = useState<boolean | null>(null);

  const login = (nextToken: string, nextUser: User) => {
    localStorage.setItem('poo_hms_token', nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setHealthProfileComplete(null);
  };

  const updateUser = useCallback((updatedUser: Partial<User>) => {
    setUser((currentUser) => currentUser ? { ...currentUser, ...updatedUser } : currentUser);
  }, []);

  const logout = () => {
     localStorage.removeItem('poo_hms_token');
    setToken(null);
    setUser(null);
    setHealthProfileComplete(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: !!token && !!user,
      healthProfileComplete,
      login,
      updateUser,
      setHealthProfileComplete,
      logout,
    }),
    [token, user, healthProfileComplete, updateUser],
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
