import { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "wouter";
import { MOCK_LOGIN_USERS, type MockUser, type UserRole } from "@/data/mockUsers";

interface AuthContextValue {
  currentUser: MockUser | null;
  loginAs: (role: UserRole) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "sellink_user_role";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const savedRole = localStorage.getItem(STORAGE_KEY) as UserRole | null;
    if (savedRole && MOCK_LOGIN_USERS[savedRole]) {
      setCurrentUser(MOCK_LOGIN_USERS[savedRole]);
    }
  }, []);

  const loginAs = (role: UserRole) => {
    const user = MOCK_LOGIN_USERS[role];
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEY, role);
    const dashboards: Record<UserRole, string> = {
      admin: "/admin",
      linker: "/linker",
      creator: "/creator",
      brand: "/brand",
    };
    setLocation(dashboards[role]);
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEY);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ currentUser, loginAs, logout, isAuthenticated: !!currentUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
