import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/auth-context";
import { useListDeals } from "@workspace/api-client-react";
import { formatKRW, formatDate, formatNumber } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { Handshake } from "lucide-react";

export default function BrandDealsPage() {
  const { currentUser } = useAuth();
  const { data: deals = [] } = useListDeals({ brandId: currentUser?.id });

  const totalRevenue = deals.reduce((s, d) => s + d.revenue, 0);
  const totalCommission = deals.reduce((s, d) => s + d.linkerCommission + d.creatorCommission, 0);

  return (
    <AppLayout title="딜 현황" requiredRole="brand">
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(["proposed", "in_progress", "completed", "rejected"] as const).map(status => {
            const count = deals.filter(d => d.status === status).length;
            return (
              <div key={status} className="bg-card border border-card-border rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-foreground">{count}</div>
                <div className="text-xs text-muted-foreground mt-1">{dealStatusLabel[status]}</div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card border border-card-border rounded-xl p-4">
            <div className="text-xs text-muted-foreground mb-1">총 매출</div>
            <div className="text-xl font-bold text-foreground">{formatKRW(totalRevenue)}</div>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4">
            <div className="text-xs text-muted-foreground mb-1">총 커미션 비용</div>
            <div className="text-xl font-bold text-amber-600">{formatKRW(totalCommission)}</div>
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {deals.length === 0 ? (
            <EmptyState icon={Handshake} title="딜 없음" description="링커가 크리에이터에게 상품을 제안하면 여기에 표시됩니다." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">상품명</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">크리에이터</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">링커</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">상태</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">클릭</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">판매수</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">매출</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">커미션</th>
                  </tr>
                </thead>
                <tbody>
                  {deals.map(d => (
                    <tr key={d.id} data-testid={`row-deal-${d.id}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{d.productName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.creatorName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.linkerName}</td>
                      <td className="px-4 py-3"><StatusBadge label={dealStatusLabel[d.status]} variant={getDealStatusVariant(d.status)} /></td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatNumber(d.clicks)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatNumber(d.salesCount)}</td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatKRW(d.revenue)}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-amber-600">{formatKRW(d.linkerCommission + d.creatorCommission)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
