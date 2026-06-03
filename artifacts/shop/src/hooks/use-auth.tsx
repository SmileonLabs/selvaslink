import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react";
import { setAuthTokenGetter, login as apiLogin, signup as apiSignup } from "@workspace/api-client-react";
import type { User } from "@workspace/api-client-react";

const TOKEN_KEY = "sellink_shop_jwt";

interface AuthContextValue {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Set once a manual login/signup completes, so a slow bootstrap /auth/me
  // response can't overwrite or clear the freshly authenticated state.
  const manualAuthRef = useRef(false);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      setAuthTokenGetter(() => token);
      fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
        .then(r => (r.ok ? r.json() : null))
        .then((user: User | null) => {
          if (manualAuthRef.current) return;
          if (user) {
            setCurrentUser(user);
          } else {
            localStorage.removeItem(TOKEN_KEY);
            setAuthTokenGetter(null);
          }
        })
        .catch(() => {
          if (manualAuthRef.current) return;
          localStorage.removeItem(TOKEN_KEY);
          setAuthTokenGetter(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const result = await apiLogin({ email, password });
    manualAuthRef.current = true;
    localStorage.setItem(TOKEN_KEY, result.token);
    setAuthTokenGetter(() => result.token);
    setCurrentUser(result.user);
  };

  const signup = async (name: string, email: string, password: string) => {
    const result = await apiSignup({ name, email, password });
    manualAuthRef.current = true;
    localStorage.setItem(TOKEN_KEY, result.token);
    setAuthTokenGetter(() => result.token);
    setCurrentUser(result.user);
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(TOKEN_KEY);
    setAuthTokenGetter(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, signup, logout, isAuthenticated: !!currentUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
