import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { ShieldCheck, Link2, Star, ShoppingBag } from "lucide-react";
import type { UserRole } from "@/data/mockUsers";

const roles: { role: UserRole; label: string; sub: string; icon: React.ElementType; color: string; bg: string }[] = [
  { role: "admin", label: "Sellink Admin", sub: "최고 관리자", icon: ShieldCheck, color: "text-violet-700", bg: "bg-violet-50 border-violet-200 hover:border-violet-400 hover:bg-violet-100" },
  { role: "linker", label: "Linker", sub: "링커 — 상품 중계인", icon: Link2, color: "text-blue-700", bg: "bg-blue-50 border-blue-200 hover:border-blue-400 hover:bg-blue-100" },
  { role: "creator", label: "Creator", sub: "크리에이터 — 인플루언서", icon: Star, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100" },
  { role: "brand", label: "Brand Partner", sub: "브랜드 파트너 — 상품공급자", icon: ShoppingBag, color: "text-amber-700", bg: "bg-amber-50 border-amber-200 hover:border-amber-400 hover:bg-amber-100" },
];

export default function LoginPage() {
  const { loginAs, isAuthenticated, currentUser } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      const dashboards: Record<string, string> = { admin: "/admin", linker: "/linker", creator: "/creator", brand: "/brand" };
      setLocation(dashboards[currentUser.role] ?? "/");
    }
  }, [isAuthenticated, currentUser, setLocation]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-2xl font-bold text-foreground tracking-tight">Sellink</span>
          </div>
          <h1 className="text-xl font-bold text-foreground mb-2">역할을 선택하여 로그인</h1>
          <p className="text-sm text-muted-foreground">상품과 크리에이터를 연결해 수익을 만드는 커머스 딜 플랫폼</p>
        </div>

        <div className="space-y-3">
          {roles.map(({ role, label, sub, icon: Icon, color, bg }) => (
            <button
              key={role}
              data-testid={`button-login-${role}`}
              onClick={() => loginAs(role)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-150 cursor-pointer text-left ${bg}`}
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center bg-white shadow-sm ${color}`}>
                <Icon size={22} />
              </div>
              <div>
                <div className={`font-semibold text-sm ${color}`}>{label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
              </div>
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          MVP 데모 — 역할 카드를 클릭하면 해당 대시보드로 이동합니다
        </p>
      </div>
    </div>
  );
}
