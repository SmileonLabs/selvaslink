import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import {
  LayoutDashboard, Package, Users, Handshake, Wallet,
  ShieldCheck, Link2, Star, LogOut, ChevronRight,
  ShoppingBag, Megaphone, TrendingUp, BarChart2, X, ShoppingCart,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const navByRole: Record<string, NavItem[]> = {
  admin: [
    { label: "대시보드", href: "/admin", icon: LayoutDashboard },
    { label: "회원 관리", href: "/admin/users", icon: Users },
    { label: "상품 관리", href: "/admin/products", icon: Package },
    { label: "딜 관리", href: "/admin/deals", icon: Handshake },
    { label: "주문 관리", href: "/admin/orders", icon: ShoppingCart },
    { label: "정산 관리", href: "/admin/settlements", icon: Wallet },
  ],
  linker: [
    { label: "대시보드", href: "/linker", icon: LayoutDashboard },
    { label: "상품 탐색", href: "/linker/products", icon: Package },
    { label: "내가 등록한 상품", href: "/linker/my-products", icon: ShoppingBag },
    { label: "내 크리에이터", href: "/linker/creators", icon: Star },
    { label: "딜 관리", href: "/linker/deals", icon: Handshake },
    { label: "정산", href: "/linker/settlements", icon: Wallet },
  ],
  creator: [
    { label: "대시보드", href: "/creator", icon: LayoutDashboard },
    { label: "받은 제안", href: "/creator/offers", icon: Megaphone },
    { label: "내가 등록한 상품", href: "/creator/my-products", icon: ShoppingBag },
    { label: "진행 중 캠페인", href: "/creator/campaigns", icon: TrendingUp },
    { label: "수익/정산", href: "/creator/earnings", icon: Wallet },
  ],
  brand: [
    { label: "대시보드", href: "/brand", icon: LayoutDashboard },
    { label: "내 상품", href: "/brand/products", icon: Package },
    { label: "상품 등록", href: "/brand/products/new", icon: ShoppingBag },
    { label: "딜 현황", href: "/brand/deals", icon: BarChart2 },
    { label: "정산/비용", href: "/brand/settlements", icon: Wallet },
  ],
};

const roleIcon: Record<string, React.ElementType> = {
  admin: ShieldCheck, linker: Link2, creator: Star, brand: ShoppingBag,
};

const roleColor: Record<string, string> = {
  admin: "bg-violet-100 text-violet-700",
  linker: "bg-blue-100 text-blue-700",
  creator: "bg-emerald-100 text-emerald-700",
  brand: "bg-amber-100 text-amber-700",
};

const roleDisplayName: Record<string, string> = {
  admin: "Sellink Admin", linker: "링커", creator: "크리에이터", brand: "브랜드 파트너",
};

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { currentUser, logout } = useAuth();
  const [location] = useLocation();

  if (!currentUser) return null;

  const navItems = navByRole[currentUser.role] ?? [];
  const RoleIcon = roleIcon[currentUser.role] ?? LayoutDashboard;

  const isActive = (href: string) => {
    if (href === `/${currentUser.role}`) return location === href;
    return location.startsWith(href);
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-card border-r border-sidebar-border w-60">
      <div className="px-5 py-4 border-b border-sidebar-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <span className="text-base font-bold text-foreground tracking-tight">Sellink</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1 rounded-lg hover:bg-muted text-muted-foreground">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="px-3 py-2.5 border-b border-sidebar-border">
        <div className={cn("flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold", roleColor[currentUser.role])}>
          <RoleIcon size={14} />
          {roleDisplayName[currentUser.role]}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              data-testid={`nav-${item.href.replace(/\//g, "-")}`}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon size={16} />
              <span>{item.label}</span>
              {active && <ChevronRight size={14} className="ml-auto opacity-70" />}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-3 border-t border-sidebar-border">
        <div className="px-3 py-2 mb-1">
          <div className="text-sm font-semibold text-foreground truncate">{currentUser.name}</div>
          <div className="text-xs text-muted-foreground truncate">{currentUser.email}</div>
        </div>
        <button
          data-testid="button-logout"
          onClick={() => { logout(); onClose?.(); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-150"
        >
          <LogOut size={16} />
          <span>로그아웃</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex shrink-0 h-screen">{sidebarContent}</aside>

      {/* Mobile overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <div className="relative z-10 h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
