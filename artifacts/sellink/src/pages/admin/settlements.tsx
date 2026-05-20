import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { mockSettlements } from "@/data/mockSettlements";
import { formatKRW, formatDate } from "@/utils/format";
import { getSettlementStatusVariant, settlementStatusLabel, roleLabel } from "@/utils/status";
import { Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettlementsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const filtered = statusFilter === "all" ? mockSettlements : mockSettlements.filter(s => s.status === statusFilter);

  const approve = (name: string) => toast({ title: "승인 완료", description: `${name}님의 정산이 승인되었습니다.` });
  const markPaid = (name: string) => toast({ title: "지급 완료", description: `${name}님의 정산이 지급 완료되었습니다.` });
  const reject = (name: string) => toast({ title: "반려", description: `${name}님의 정산이 반려되었습니다.`, variant: "destructive" });

  return (
    <AppLayout title="정산 관리" requiredRole="admin">
      <div className="space-y-4">
        <div className="flex justify-end">
          <select data-testid="select-status-filter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-border rounded-lg px-3 py-2 bg-card focus:outline-none focus:ring-2 focus:ring-ring">
            <option value="all">전체</option>
            <option value="pending">대기중</option>
            <option value="approved">승인됨</option>
            <option value="paid">지급완료</option>
            <option value="rejected">반려</option>
          </select>
        </div>
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <EmptyState icon={Wallet} title="정산 없음" />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">대상자</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">역할</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">정산 금액</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">상태</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">신청일</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">지급일</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">관리</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id} data-testid={`row-settlement-${s.id}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{s.userName}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{roleLabel[s.role]}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatKRW(s.amount)}</td>
                    <td className="px-4 py-3"><StatusBadge label={settlementStatusLabel[s.status]} variant={getSettlementStatusVariant(s.status)} /></td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(s.requestedAt)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.paidAt ? formatDate(s.paidAt) : "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {s.status === "pending" && <>
                          <button data-testid={`button-approve-${s.id}`} onClick={() => approve(s.userName)} className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg hover:opacity-90">승인</button>
                          <button data-testid={`button-reject-${s.id}`} onClick={() => reject(s.userName)} className="text-xs px-2.5 py-1 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20">반려</button>
                        </>}
                        {s.status === "approved" && <button data-testid={`button-markpaid-${s.id}`} onClick={() => markPaid(s.userName)} className="text-xs px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200">지급완료</button>}
                      </div>
                    </td>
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
