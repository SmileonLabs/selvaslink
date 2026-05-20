import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/AuthContext";
import { mockDeals } from "@/data/mockDeals";
import { formatKRW, formatDate, formatNumber } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { Handshake, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LinkerDealsPage() {
  const { currentUser } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  const myDeals = mockDeals.filter(d => d.linkerId === currentUser?.id);
  const filtered = statusFilter === "all" ? myDeals : myDeals.filter(d => d.status === statusFilter);

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link).then(() => toast({ title: "복사됨", description: "트래킹 링크가 복사되었습니다." }));
  };

  return (
    <AppLayout title="딜 관리" requiredRole="linker">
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

        {filtered.length === 0 ? (
          <EmptyState icon={Handshake} title="딜 없음" description="새로운 딜을 제안해보세요." />
        ) : (
          <div className="space-y-3">
            {filtered.map(d => (
              <div key={d.id} data-testid={`card-deal-${d.id}`} className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground truncate">{d.productName}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{d.brandName} · {d.creatorName}</div>
                  </div>
                  <StatusBadge label={dealStatusLabel[d.status]} variant={getDealStatusVariant(d.status)} />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mb-3">
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">클릭</div>
                    <div className="font-semibold text-foreground mt-0.5">{formatNumber(d.clicks)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">판매</div>
                    <div className="font-semibold text-foreground mt-0.5">{formatNumber(d.salesCount)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">매출</div>
                    <div className="font-semibold text-foreground mt-0.5">{formatKRW(d.revenue)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">내 수익</div>
                    <div className="font-semibold text-emerald-600 mt-0.5">{formatKRW(d.linkerCommission)}</div>
                  </div>
                </div>
                {d.trackingLink && (
                  <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 text-xs">
                    <span className="text-muted-foreground flex-1 truncate">{d.trackingLink}</span>
                    <button data-testid={`button-copy-link-${d.id}`} onClick={() => copyLink(d.trackingLink!)} className="shrink-0 flex items-center gap-1 text-primary hover:opacity-80">
                      <Copy size={12} />복사
                    </button>
                  </div>
                )}
                <div className="text-xs text-muted-foreground mt-2">{formatDate(d.createdAt)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
