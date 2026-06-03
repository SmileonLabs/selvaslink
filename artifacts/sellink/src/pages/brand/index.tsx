import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuth } from "@/contexts/auth-context";
import {
  useGetBrandDashboard,
  useListDeals,
  useListProducts,
} from "@workspace/api-client-react";
import { formatKRW, formatDate, formatNumber } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { Package, Handshake, TrendingUp, Wallet } from "lucide-react";
import { Link } from "wouter";

export default function BrandDashboard() {
  const { currentUser } = useAuth();

  const { data: stats } = useGetBrandDashboard();
  const { data: deals } = useListDeals({ brandId: currentUser?.id });
  const { data: products } = useListProducts({ brandId: currentUser?.id });

  const recentDeals = [...(deals ?? [])].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5);
  const topProducts = [...(products ?? [])].sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0)).slice(0, 4);

  return (
    <AppLayout title="브랜드 대시보드" requiredRole="brand">
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="등록 상품" value={stats?.totalProducts ?? 0} icon={Package} iconColor="text-primary" />
          <StatCard label="진행 중 딜" value={stats?.activeDeals ?? 0} icon={Handshake} iconColor="text-emerald-600" />
          <StatCard label="이번달 매출" value={formatKRW(stats?.monthlySales ?? 0)} icon={TrendingUp} iconColor="text-violet-600" />
          <StatCard label="커미션 비용" value={formatKRW(stats?.totalCommission ?? 0)} icon={Wallet} iconColor="text-amber-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-foreground">최근 딜 현황</h2>
              <Link href="/brand/deals" className="text-xs text-primary hover:underline">전체보기</Link>
            </div>
            {recentDeals.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">진행 중인 딜 없음</div>
            ) : (
              <div className="space-y-2">
                {recentDeals.map(d => (
                  <div key={d.id} data-testid={`row-deal-${d.id}`} className="flex items-center justify-between gap-3 py-2.5 border-b border-border last:border-0">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">{d.productName}</div>
                      <div className="text-xs text-muted-foreground truncate">{d.creatorName} · {d.linkerName}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="text-sm font-semibold text-foreground whitespace-nowrap">{formatKRW(d.revenue)}</div>
                        <div className="text-xs text-muted-foreground">{formatNumber(d.salesCount)}건</div>
                      </div>
                      <StatusBadge label={dealStatusLabel[d.status]} variant={getDealStatusVariant(d.status)} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-foreground">상위 상품</h2>
              <Link href="/brand/products" className="text-xs text-primary hover:underline">전체보기</Link>
            </div>
            {topProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">등록 상품 없음</div>
            ) : (
              <div className="space-y-2">
                {topProducts.map((p, i) => (
                  <div key={p.id} data-testid={`row-product-${p.id}`} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{p.category} · 딜 {p.activeDeals ?? 0}건</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-semibold text-foreground whitespace-nowrap">{formatKRW(p.revenue ?? 0)}</div>
                      <div className="text-xs text-muted-foreground">{formatNumber(p.salesCount ?? 0)}건</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
