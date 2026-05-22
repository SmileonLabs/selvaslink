import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useListDeals } from "@workspace/api-client-react";
import { formatKRW, formatDate, formatNumber } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { Handshake } from "lucide-react";

export default function AdminDealsPage() {
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: deals = [] } = useListDeals({
    status: statusFilter !== "all" ? statusFilter : undefined,
  });

  return (
    <AppLayout title="딜 관리" requiredRole="admin">
      <div className="space-y-4">
        <div className="flex justify-end">
          <select data-testid="select-status-filter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-border rounded-lg px-3 py-2 bg-card focus:outline-none focus:ring-2 focus:ring-ring">
            <option value="all">전체 상태</option>
            <option value="proposed">제안됨</option>
            <option value="accepted">수락됨</option>
            <option value="in_progress">진행중</option>
            <option value="completed">완료</option>
            <option value="rejected">거절됨</option>
          </select>
        </div>
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {deals.length === 0 ? (
            <EmptyState icon={Handshake} title="딜 없음" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">상품명</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">브랜드</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">링커</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">크리에이터</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">상태</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">판매 수</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">매출</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">생성일</th>
                  </tr>
                </thead>
                <tbody>
                  {deals.map(d => (
                    <tr key={d.id} data-testid={`row-deal-${d.id}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{d.productName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.brandName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.linkerName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.creatorName}</td>
                      <td className="px-4 py-3"><StatusBadge label={dealStatusLabel[d.status]} variant={getDealStatusVariant(d.status)} /></td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatNumber(d.salesCount)}</td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium">{formatKRW(d.revenue)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(d.createdAt)}</td>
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
