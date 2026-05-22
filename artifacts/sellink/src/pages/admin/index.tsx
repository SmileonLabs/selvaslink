import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Users, Package, Handshake, Wallet, TrendingUp, Clock } from "lucide-react";
import {
  useGetAdminDashboard,
  useListProducts,
  useListSettlements,
  useListActivities,
  useUpdateProductStatus,
  useUpdateSettlementStatus,
  getListProductsQueryKey,
  getListSettlementsQueryKey,
  getGetAdminDashboardQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatKRW, formatDate } from "@/utils/format";
import { getProductStatusVariant, productStatusLabel, getSettlementStatusVariant, settlementStatusLabel } from "@/utils/status";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stats } = useGetAdminDashboard();
  const { data: pendingProducts } = useListProducts({ status: "pending" });
  const { data: pendingSettlements } = useListSettlements({ status: "pending" });
  const { data: activities } = useListActivities({ limit: 8 });

  const approveProduct = useUpdateProductStatus({
    mutation: {
      onSuccess: (_, { id }) => {
        toast({ title: "승인 완료", description: "상품이 판매 중으로 변경되었습니다." });
        void queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        void queryClient.invalidateQueries({ queryKey: getGetAdminDashboardQueryKey() });
      },
    },
  });

  const approveSettlement = useUpdateSettlementStatus({
    mutation: {
      onSuccess: () => {
        toast({ title: "승인 완료", description: "정산이 승인되었습니다." });
        void queryClient.invalidateQueries({ queryKey: getListSettlementsQueryKey() });
        void queryClient.invalidateQueries({ queryKey: getGetAdminDashboardQueryKey() });
      },
    },
  });

  return (
    <AppLayout title="관리자 대시보드" requiredRole="admin">
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="링커" value={stats?.totalLinkers ?? 0} icon={Users} iconColor="text-blue-600" />
          <StatCard label="크리에이터" value={stats?.totalCreators ?? 0} icon={Users} iconColor="text-emerald-600" />
          <StatCard label="브랜드 파트너" value={stats?.totalBrands ?? 0} icon={Package} iconColor="text-amber-600" />
          <StatCard label="등록 상품" value={stats?.totalProducts ?? 0} icon={Package} iconColor="text-violet-600" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard label="진행 중 딜" value={stats?.activeDeals ?? 0} icon={Handshake} iconColor="text-primary" />
          <StatCard label="이번 달 총 거래액" value={formatKRW(stats?.monthlyRevenue ?? 0)} icon={TrendingUp} iconColor="text-emerald-600" />
          <StatCard label="정산 대기 건수" value={stats?.pendingSettlementsCount ?? 0} icon={Wallet} iconColor="text-amber-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-foreground">승인 대기 상품</h2>
              <span className="text-xs text-muted-foreground">{pendingProducts?.length ?? 0}건</span>
            </div>
            {!pendingProducts?.length ? (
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
                      <button
                        data-testid={`button-approve-product-${p.id}`}
                        onClick={() => approveProduct.mutate({ id: p.id, data: { status: "active" } })}
                        disabled={approveProduct.isPending}
                        className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 whitespace-nowrap disabled:opacity-60"
                      >
                        승인
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-foreground">정산 대기 목록</h2>
              <span className="text-xs text-muted-foreground">{pendingSettlements?.length ?? 0}건</span>
            </div>
            {!pendingSettlements?.length ? (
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
                      <button
                        data-testid={`button-approve-settlement-${s.id}`}
                        onClick={() => approveSettlement.mutate({ id: s.id, data: { status: "approved" } })}
                        disabled={approveSettlement.isPending}
                        className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-60"
                      >
                        승인
                      </button>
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
            {(activities ?? []).map(a => (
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
            {!activities?.length && <div className="text-center py-6 text-muted-foreground text-sm">활동 내역 없음</div>}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
