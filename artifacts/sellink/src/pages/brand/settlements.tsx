import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/AuthContext";
import { mockSettlements } from "@/data/mockSettlements";
import { mockDeals } from "@/data/mockDeals";
import { formatKRW, formatDate } from "@/utils/format";
import { getSettlementStatusVariant, settlementStatusLabel } from "@/utils/status";
import { Wallet } from "lucide-react";

export default function BrandSettlementsPage() {
  const { currentUser } = useAuth();
  const mySettlements = mockSettlements.filter(s => s.userId === currentUser?.id);
  const myDeals = mockDeals.filter(d => d.brandId === currentUser?.id);

  const totalRevenue = myDeals.reduce((s, d) => s + d.revenue, 0);
  const totalPaid = mySettlements.filter(s => s.status === "paid").reduce((s, x) => s + x.amount, 0);
  const totalPending = mySettlements.filter(s => s.status === "pending").reduce((s, x) => s + x.amount, 0);

  return (
    <AppLayout title="정산/비용" requiredRole="brand">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="총 매출" value={formatKRW(totalRevenue)} icon={Wallet} iconColor="text-primary" />
          <StatCard label="지급 완료 커미션" value={formatKRW(totalPaid)} icon={Wallet} iconColor="text-emerald-600" />
          <StatCard label="정산 대기" value={formatKRW(totalPending)} icon={Wallet} iconColor="text-amber-600" />
        </div>

        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {mySettlements.length === 0 ? (
            <EmptyState icon={Wallet} title="정산 내역 없음" description="커미션 정산 내역이 여기에 표시됩니다." />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">금액</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">상태</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">신청일</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">지급일</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">메모</th>
                </tr>
              </thead>
              <tbody>
                {mySettlements.map(s => (
                  <tr key={s.id} data-testid={`row-settlement-${s.id}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatKRW(s.amount)}</td>
                    <td className="px-4 py-3"><StatusBadge label={settlementStatusLabel[s.status]} variant={getSettlementStatusVariant(s.status)} /></td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(s.requestedAt)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.paidAt ? formatDate(s.paidAt) : "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.memo ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
