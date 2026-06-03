import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { login as apiLogin } from "@workspace/api-client-react";
import type { User } from "@workspace/api-client-react";
import { AuthContext, TOKEN_KEY } from "./auth-context";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      setAuthTokenGetter(() => token);
      fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null)
        .then((user: User | null) => {
          if (user) {
            setCurrentUser(user);
          } else {
            localStorage.removeItem(TOKEN_KEY);
            setAuthTokenGetter(null);
          }
        })
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY);
          setAuthTokenGetter(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const result = await apiLogin({ email, password, role: "admin" });
    localStorage.setItem(TOKEN_KEY, result.token);
    setAuthTokenGetter(() => result.token);
    setCurrentUser(result.user);
    const dashboards: Record<string, string> = {
      admin: "/admin",
      linker: "/linker",
      creator: "/creator",
      brand: "/brand",
    };
    setLocation(dashboards[result.user.role] ?? "/");
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(TOKEN_KEY);
    setAuthTokenGetter(null);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, isAuthenticated: !!currentUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}
