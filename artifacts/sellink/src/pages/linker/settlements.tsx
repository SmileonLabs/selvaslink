import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { StatCard } from "@/components/common/StatCard";
import { useAuth } from "@/contexts/AuthContext";
import { mockSettlements } from "@/data/mockSettlements";
import { mockDeals } from "@/data/mockDeals";
import { formatKRW, formatDate } from "@/utils/format";
import { getSettlementStatusVariant, settlementStatusLabel } from "@/utils/status";
import { Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LinkerSettlementsPage() {
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const mySettlements = mockSettlements.filter(s => s.userId === currentUser?.id);
  const myDeals = mockDeals.filter(d => d.linkerId === currentUser?.id);

  const totalEarned = mySettlements.filter(s => s.status === "paid").reduce((acc, s) => acc + s.amount, 0);
  const pendingAmount = mySettlements.filter(s => s.status === "pending").reduce((acc, s) => acc + s.amount, 0);
  const totalCommission = myDeals.reduce((acc, d) => acc + d.linkerCommission, 0);

  const request = () => toast({ title: "정산 신청", description: "정산 신청이 접수되었습니다. 관리자 승인 후 지급됩니다." });

  return (
    <AppLayout title="정산" requiredRole="linker">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="누적 수익" value={formatKRW(totalCommission)} icon={Wallet} iconColor="text-primary" />
          <StatCard label="받은 정산" value={formatKRW(totalEarned)} icon={Wallet} iconColor="text-emerald-600" />
          <StatCard label="정산 대기" value={formatKRW(pendingAmount)} icon={Wallet} iconColor="text-amber-600" />
        </div>

        <div className="flex justify-end">
          <button data-testid="button-request-settlement" onClick={request} className="text-sm px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity">
            정산 신청
          </button>
        </div>

        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {mySettlements.length === 0 ? (
            <EmptyState icon={Wallet} title="정산 내역 없음" description="딜이 완료되면 정산을 신청할 수 있습니다." />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">정산 금액</th>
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
