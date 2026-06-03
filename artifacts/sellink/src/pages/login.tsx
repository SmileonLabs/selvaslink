import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { ShieldCheck, Link2, Star, ShoppingBag, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DEMO_ACCOUNTS = [
  { role: "admin", email: "admin@sellink.io", label: "Sellink Admin", sub: "최고 관리자", icon: ShieldCheck, color: "text-violet-700", bg: "bg-violet-50 border-violet-200 hover:border-violet-400 hover:bg-violet-100" },
  { role: "linker", email: "linker@sellink.io", label: "Linker", sub: "링커 — 상품 중계인", icon: Link2, color: "text-blue-700", bg: "bg-blue-50 border-blue-200 hover:border-blue-400 hover:bg-blue-100" },
  { role: "creator", email: "creator@sellink.io", label: "Creator", sub: "크리에이터 — 인플루언서", icon: Star, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100" },
  { role: "brand", email: "brand@sellink.io", label: "Brand Partner", sub: "브랜드 파트너 — 상품공급자", icon: ShoppingBag, color: "text-amber-700", bg: "bg-amber-50 border-amber-200 hover:border-amber-400 hover:bg-amber-100" },
] as const;

export default function LoginPage() {
  const { login, isAuthenticated, currentUser, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      const dashboards: Record<string, string> = { admin: "/admin", linker: "/linker", creator: "/creator", brand: "/brand" };
      setLocation(dashboards[currentUser.role] ?? "/");
    }
  }, [isAuthenticated, currentUser, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: "입력 오류", description: "이메일과 비밀번호를 입력해 주세요.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
    } catch {
      toast({ title: "로그인 실패", description: "이메일 또는 비밀번호가 올바르지 않습니다.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setSubmitting(true);
    try {
      await login(demoEmail, "password123");
    } catch {
      toast({ title: "로그인 실패", description: "데모 계정 로그인에 실패했습니다.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-2xl font-bold text-foreground tracking-tight">Sellink</span>
          </div>
          <h1 className="text-xl font-bold text-foreground mb-2">로그인</h1>
          <p className="text-sm text-muted-foreground">상품과 크리에이터를 연결해 수익을 만드는 커머스 딜 플랫폼</p>
        </div>

        <form data-testid="form-login" onSubmit={handleSubmit} className="space-y-3 mb-6">
          <div>
            <input
              data-testid="input-email"
              type="email"
              placeholder="이메일"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <input
              data-testid="input-password"
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            data-testid="button-login-submit"
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 size={14} className="animate-spin" />}
            로그인
          </button>
        </form>

        <div className="relative mb-5">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
          <div className="relative flex justify-center"><span className="bg-background px-3 text-xs text-muted-foreground">데모 계정으로 빠른 로그인</span></div>
        </div>

        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map(({ role, email: demoEmail, label, sub, icon: Icon, color, bg }) => (
            <button
              key={role}
              data-testid={`button-login-${role}`}
              onClick={() => handleDemoLogin(demoEmail)}
              disabled={submitting}
              className={`w-full flex items-center gap-4 p-3.5 rounded-xl border-2 transition-all duration-150 cursor-pointer text-left disabled:opacity-60 ${bg}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white shadow-sm shrink-0 ${color}`}>
                <Icon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className={`font-semibold text-sm ${color}`}>{label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
              </div>
              <div className="text-xs text-muted-foreground shrink-0 hidden sm:block">{demoEmail}</div>
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          데모 비밀번호: <span className="font-mono">password123</span>
        </p>
      </div>
    </div>
  );
}
