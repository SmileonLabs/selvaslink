import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Users, Package, Handshake, Wallet, TrendingUp, Clock } from "lucide-react";
import { mockUsers } from "@/data/mockUsers";
import { mockProducts } from "@/data/mockProducts";
import { mockDeals } from "@/data/mockDeals";
import { mockSettlements } from "@/data/mockSettlements";
import { mockActivities } from "@/data/mockActivities";
import { formatKRW, formatDate } from "@/utils/format";
import { getProductStatusVariant, productStatusLabel, getSettlementStatusVariant, settlementStatusLabel } from "@/utils/status";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const { toast } = useToast();
  const totalLinkers = mockUsers.filter(u => u.role === "linker").length;
  const totalCreators = mockUsers.filter(u => u.role === "creator").length;
  const totalBrands = mockUsers.filter(u => u.role === "brand").length;
  const totalProducts = mockProducts.length;
  const activeDeals = mockDeals.filter(d => d.status === "in_progress").length;
  const monthlyRevenue = mockDeals.reduce((s, d) => s + d.revenue, 0);
  const pendingProducts = mockProducts.filter(p => p.status === "pending");
  const pendingSettlements = mockSettlements.filter(s => s.status === "pending");

  const approve = (name: string) => toast({ title: "승인 완료", description: `'${name}' 처리되었습니다.` });

  return (
    <AppLayout title="관리자 대시보드" requiredRole="admin">
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="링커" value={totalLinkers} icon={Users} iconColor="text-blue-600" trend={{ value: 12 }} />
          <StatCard label="크리에이터" value={totalCreators} icon={Users} iconColor="text-emerald-600" trend={{ value: 8 }} />
          <StatCard label="브랜드 파트너" value={totalBrands} icon={Package} iconColor="text-amber-600" />
          <StatCard label="등록 상품" value={totalProducts} icon={Package} iconColor="text-violet-600" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard label="진행 중 딜" value={activeDeals} icon={Handshake} iconColor="text-primary" />
          <StatCard label="이번 달 총 거래액" value={formatKRW(monthlyRevenue)} icon={TrendingUp} iconColor="text-emerald-600" />
          <StatCard label="정산 대기 건수" value={pendingSettlements.length} icon={Wallet} iconColor="text-amber-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-foreground">승인 대기 상품</h2>
              <span className="text-xs text-muted-foreground">{pendingProducts.length}건</span>
            </div>
            {pendingProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">대기 상품 없음</div>
            ) : (
              <div className="space-y-3">
                {pendingProducts.map(p => (
                  <div key={p.id} data-testid={`row-pending-product-${p.id}`} className="flex items-start sm:items-center justify-between gap-3 py-2 border-b border-border last:border-0">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{p.brandName} · {p.category}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge label={productStatusLabel[p.status]} variant={getProductStatusVariant(p.status)} />
                      <button data-testid={`button-approve-product-${p.id}`} onClick={() => approve(p.name)} className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 whitespace-nowrap">승인</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-foreground">정산 대기 목록</h2>
              <span className="text-xs text-muted-foreground">{pendingSettlements.length}건</span>
            </div>
            {pendingSettlements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">대기 정산 없음</div>
            ) : (
              <div className="space-y-3">
                {pendingSettlements.map(s => (
                  <div key={s.id} data-testid={`row-pending-settlement-${s.id}`} className="flex items-start sm:items-center justify-between gap-3 py-2 border-b border-border last:border-0">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-foreground">{s.userName}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(s.requestedAt)} · {s.role}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-semibold text-foreground whitespace-nowrap">{formatKRW(s.amount)}</span>
                      <button data-testid={`button-approve-settlement-${s.id}`} onClick={() => approve(s.userName)} className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90">승인</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
          <h2 className="font-semibold text-sm text-foreground mb-4">최근 활동</h2>
          <div className="space-y-2">
            {mockActivities.slice(0, 8).map(a => (
              <div key={a.id} data-testid={`activity-${a.id}`} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Clock size={13} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-snug">{a.message}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatDate(a.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
