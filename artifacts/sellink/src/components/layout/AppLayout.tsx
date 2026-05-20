import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  requiredRole?: string | string[];
}

export function AppLayout({ children, title, requiredRole }: AppLayoutProps) {
  const { currentUser, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
      return;
    }
    if (requiredRole && currentUser) {
      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      if (!roles.includes(currentUser.role)) {
        const dashboards: Record<string, string> = {
          admin: "/admin", linker: "/linker", creator: "/creator", brand: "/brand",
        };
        setLocation(dashboards[currentUser.role] ?? "/login");
      }
    }
  }, [isAuthenticated, currentUser, requiredRole, setLocation]);

  if (!isAuthenticated || !currentUser) return null;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
