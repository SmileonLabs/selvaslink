import { Link } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useEffect } from "react";
import { useLocation } from "wouter";
import {
  ArrowRight, Link2, Star, ShoppingBag, ShieldCheck,
  TrendingUp, Handshake, Wallet, BarChart2, CheckCircle,
  Store, Tag, Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Link2,
    color: "bg-blue-100 text-blue-700",
    title: "링커 (Linker)",
    desc: "브랜드 상품을 발굴하고, 딱 맞는 크리에이터를 연결해 딜을 성사시켜요. 매출의 일정 비율을 수익으로 가져갑니다.",
  },
  {
    icon: Star,
    color: "bg-emerald-100 text-emerald-700",
    title: "크리에이터 (Creator)",
    desc: "내 채널과 어울리는 상품 제안을 받고, 팔릴수록 수익이 쌓입니다. 별도 투자 없이 콘텐츠 하나로 수익화하세요.",
  },
  {
    icon: ShoppingBag,
    color: "bg-amber-100 text-amber-700",
    title: "브랜드 파트너 (Brand)",
    desc: "상품을 등록하면 링커가 최적의 크리에이터와 연결해 드립니다. 성과 기반 커미션으로 리스크 없이 판매를 늘리세요.",
  },
];

const steps = [
  { num: "01", title: "브랜드가 상품 등록", desc: "판매가, 커미션율, 상세 정보를 입력하고 등록합니다." },
  { num: "02", title: "링커가 크리에이터에게 제안", desc: "채널 성격에 맞는 크리에이터를 골라 딜 제안을 보냅니다." },
  { num: "03", title: "크리에이터가 수락 후 콘텐츠 제작", desc: "전용 트래킹 링크와 할인코드로 홍보 콘텐츠를 게시합니다." },
  { num: "04", title: "성과에 따라 자동 정산", desc: "판매 매출에서 커미션이 자동 계산되고, 정산 신청 한 번으로 지급됩니다." },
];

const stats = [
  { value: "1,200+", label: "등록 크리에이터" },
  { value: "350+", label: "브랜드 파트너" },
  { value: "₩48억+", label: "누적 거래액" },
  { value: "92%", label: "캠페인 완료율" },
];

const shopPreview = [
  { img: "/shop/products/collagen-jelly.png", name: "글로우핏 콜라겐 젤리", price: "₩28,000" },
  { img: "/shop/products/yoga-mat.png", name: "홈핏 접이식 요가매트", price: "₩39,000" },
  { img: "/shop/products/baby-wrap.png", name: "맘케어 순면 포대기", price: "₩35,000" },
  { img: "/shop/products/smart-jumprope.png", name: "홈핏 스마트 줄넘기", price: "₩48,000" },
];

const shopBenefits = [
  { icon: Tag, title: "특별 혜택가", desc: "공동구매 전용 할인가로 더 합리적으로 구매하세요." },
  { icon: Sparkles, title: "크리에이터 큐레이션", desc: "검증된 크리에이터가 직접 선별한 상품만 만나보세요." },
  { icon: ShieldCheck, title: "안심 거래", desc: "Sellink가 검증한 브랜드 파트너 상품으로 신뢰할 수 있어요." },
];

export default function LandingPage() {
  const { isAuthenticated, currentUser } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      const dashboards: Record<string, string> = {
        admin: "/admin", linker: "/linker", creator: "/creator", brand: "/brand",
      };
      setLocation(dashboards[currentUser.role]);
    }
  }, [isAuthenticated, currentUser, setLocation]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-base font-bold text-foreground tracking-tight">Sellink</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="/shop/"
              data-testid="nav-link-shop"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 text-foreground rounded-lg hover:bg-muted transition-colors"
            >
              <Store size={14} /> 공동구매 샵
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
            >
              시작하기 <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-semibold mb-6">
          <TrendingUp size={13} />
          커머스 딜 플랫폼
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-5">
          브랜드와 크리에이터를<br className="hidden sm:block" />
          <span className="text-primary"> 연결하는 수익 플랫폼</span>
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto mb-8 leading-relaxed">
          Sellink는 브랜드 파트너, 링커, 크리에이터가 함께 만드는<br className="hidden sm:block" />
          성과 기반 커머스 딜 플랫폼입니다. 팔릴수록 모두가 수익을 나눕니다.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            무료로 시작하기 <ArrowRight size={15} />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-muted text-foreground rounded-xl font-semibold text-sm hover:bg-border transition-colors"
          >
            어떻게 작동하나요?
          </a>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-card border-y border-border py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-2xl sm:text-3xl font-bold text-primary">{s.value}</div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">3가지 역할, 하나의 플랫폼</h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto">
            링커, 크리에이터, 브랜드 파트너 모두 Sellink 하나로 연결됩니다.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-card border border-card-border rounded-2xl p-6 flex flex-col gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${f.color}`}>
                  <Icon size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-muted/50 border-y border-border py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">이렇게 작동합니다</h2>
            <p className="text-muted-foreground text-sm sm:text-base">4단계로 상품이 팔리고, 수익이 분배됩니다.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step, i) => (
              <div key={step.num} className="relative bg-card border border-card-border rounded-2xl p-5">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 -right-3 z-10">
                    <ArrowRight size={18} className="text-muted-foreground" />
                  </div>
                )}
                <div className="text-3xl font-black text-primary/20 mb-3 leading-none">{step.num}</div>
                <h3 className="font-bold text-sm text-foreground mb-2">{step.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">Sellink만의 강점</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            { icon: Handshake, title: "실시간 딜 트래킹", desc: "클릭 수, 판매 수, 매출이 대시보드에 실시간 반영됩니다. 어떤 크리에이터가 어떤 성과를 내는지 한눈에 파악하세요." },
            { icon: BarChart2, title: "성과 기반 커미션", desc: "판매가 일어날 때만 커미션이 발생합니다. 브랜드는 리스크 없이, 크리에이터와 링커는 노력한 만큼 수익을 얻습니다." },
            { icon: Wallet, title: "간편한 정산 시스템", desc: "정산 신청 한 번으로 수익을 받을 수 있습니다. 관리자 승인 후 빠르게 지급됩니다." },
            { icon: ShieldCheck, title: "검증된 크리에이터 네트워크", desc: "링커가 직접 관리하는 검증된 크리에이터만 참여합니다. 브랜드는 안심하고 캠페인을 맡길 수 있어요." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex gap-4 bg-card border border-card-border rounded-2xl p-5">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                  <Icon size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-foreground mb-1.5">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sellink Shop */}
      <section id="shop" className="bg-muted/50 border-y border-border py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="bg-card border border-card-border rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
            {/* Copy */}
            <div className="p-8 sm:p-10 flex flex-col justify-center gap-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-semibold w-fit">
                <ShoppingBag size={13} /> Sellink Shop
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
                크리에이터가 직접 선별한<br className="hidden sm:block" /> 특별한 공동구매
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                믿을 수 있는 크리에이터가 추천하는 상품을 특별 혜택가로 만나보세요. 지금 진행 중인 공동구매에 바로 참여할 수 있습니다.
              </p>
              <ul className="flex flex-col gap-3">
                {shopBenefits.map((b) => {
                  const Icon = b.icon;
                  return (
                    <li key={b.title} className="flex gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <Icon size={17} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm text-foreground">{b.title}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">{b.desc}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <a
                href="/shop/"
                data-testid="link-shop"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity w-fit"
              >
                공동구매 샵 둘러보기 <ArrowRight size={15} />
              </a>
            </div>
            {/* Product preview */}
            <div className="bg-muted/40 border-t lg:border-t-0 lg:border-l border-border p-8 flex items-center justify-center">
              <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                {shopPreview.map((p) => (
                  <a
                    key={p.name}
                    href="/shop/"
                    data-testid={`shop-preview-${p.name}`}
                    className="bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <img
                      src={p.img}
                      alt={p.name}
                      loading="lazy"
                      className="w-full aspect-square object-cover"
                    />
                    <div className="p-2.5">
                      <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                      <p className="text-sm font-bold text-primary mt-0.5">{p.price}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">지금 바로 시작해 보세요</h2>
          <p className="text-white/80 text-sm sm:text-base mb-8 max-w-md mx-auto">
            브랜드 파트너, 링커, 크리에이터 — 어떤 역할로든 Sellink에서 수익을 만들 수 있습니다.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-primary rounded-xl font-semibold text-sm hover:bg-white/90 transition-colors"
          >
            무료 데모 체험 <ArrowRight size={15} />
          </Link>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-white/70 text-xs">
            {["가입비 없음", "성과 기반 수익", "실시간 대시보드", "간편 정산"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle size={12} className="text-white/60" />{t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-xs">S</span>
            </div>
            <span className="font-semibold text-foreground">Sellink</span>
            <span>— 커머스 딜 플랫폼</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/shop/"
              data-testid="footer-link-shop"
              className="hover:text-foreground transition-colors"
            >
              공동구매 샵
            </a>
            <span>© 2026 Sellink. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
