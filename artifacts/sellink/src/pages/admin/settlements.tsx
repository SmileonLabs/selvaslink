import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import {
  useListSettlements,
  useUpdateSettlementStatus,
  getListSettlementsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatKRW, formatDate } from "@/utils/format";
import { getSettlementStatusVariant, settlementStatusLabel, roleLabel } from "@/utils/status";
import { Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettlementsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settlements = [] } = useListSettlements({
    status: statusFilter !== "all" ? statusFilter : undefined,
  });

  const updateStatus = useUpdateSettlementStatus({
    mutation: {
      onSuccess: () => void queryClient.invalidateQueries({ queryKey: getListSettlementsQueryKey() }),
    },
  });

  const approve = (id: string, name: string) => {
    updateStatus.mutate({ id, data: { status: "approved" } }, {
      onSuccess: () => toast({ title: "승인 완료", description: `${name}님의 정산이 승인되었습니다.` }),
    });
  };

  const markPaid = (id: string, name: string) => {
    updateStatus.mutate({ id, data: { status: "paid" } }, {
      onSuccess: () => toast({ title: "지급 완료", description: `${name}님의 정산이 지급 완료되었습니다.` }),
    });
  };

  const reject = (id: string, name: string) => {
    updateStatus.mutate({ id, data: { status: "rejected" } }, {
      onSuccess: () => toast({ title: "반려", description: `${name}님의 정산이 반려되었습니다.`, variant: "destructive" }),
    });
  };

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
          {settlements.length === 0 ? (
            <EmptyState icon={Wallet} title="정산 없음" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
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
                  {settlements.map(s => (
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
                            <button data-testid={`button-approve-${s.id}`} onClick={() => approve(s.id, s.userName)} disabled={updateStatus.isPending} className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg hover:opacity-90 disabled:opacity-60">승인</button>
                            <button data-testid={`button-reject-${s.id}`} onClick={() => reject(s.id, s.userName)} disabled={updateStatus.isPending} className="text-xs px-2.5 py-1 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 disabled:opacity-60">반려</button>
                          </>}
                          {s.status === "approved" && <button data-testid={`button-markpaid-${s.id}`} onClick={() => markPaid(s.id, s.userName)} disabled={updateStatus.isPending} className="text-xs px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 disabled:opacity-60">지급완료</button>}
                        </div>
                      </td>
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
