"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  clearAuth,
  getUser,
  isAdmin as checkAdmin,
  saveUser,
  checkIsAdminEmail,
} from "@/lib/auth";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  admin: boolean;
  loading: boolean;
  login: (user: User, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getUser());
    setAdmin(checkAdmin());
    setLoading(false);
  }, []);

  const login = (loggedUser: User, email: string) => {
    const adminUser = checkIsAdminEmail(email);
    saveUser(loggedUser, adminUser);
    setUser(loggedUser);
    setAdmin(adminUser);
  };

  const logout = () => {
    clearAuth();
    setUser(null);
    setAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus di dalam AuthProvider");
  return ctx;
}
