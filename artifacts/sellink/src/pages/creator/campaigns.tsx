import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/auth-context";
import {
  useListDeals,
  useListCreators,
} from "@workspace/api-client-react";
import { formatKRW, formatDate, formatNumber } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { TrendingUp, Copy, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CreatorCampaignsPage() {
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const { data: allCreators = [] } = useListCreators();
  const myCreator = allCreators.find(c => c.userId === currentUser?.id);
  const { data: deals = [] } = useListDeals({ creatorId: myCreator?.id });

  const active = deals.filter(d => d.status === "in_progress" || d.status === "completed");

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link).then(() => toast({ title: "복사됨", description: "트래킹 링크가 클립보드에 복사되었습니다." }));
  };

  return (
    <AppLayout title="진행 중 캠페인" requiredRole="creator">
      <div className="space-y-4">
        {active.length === 0 ? (
          <EmptyState icon={TrendingUp} title="진행 중 캠페인 없음" description="딜 제안을 수락하면 여기에 표시됩니다." />
        ) : (
          <div className="space-y-4">
            {active.map(d => (
              <div key={d.id} data-testid={`card-campaign-${d.id}`} className="bg-card border border-card-border rounded-xl p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="text-base font-semibold text-foreground">{d.productName}</div>
                    <div className="text-sm text-muted-foreground">{d.brandName} · {formatDate(d.createdAt)}</div>
                  </div>
                  <StatusBadge label={dealStatusLabel[d.status]} variant={getDealStatusVariant(d.status)} />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4">
                  <div className="bg-muted rounded-lg p-2.5 text-center">
                    <div className="text-muted-foreground">클릭 수</div>
                    <div className="font-bold text-foreground mt-0.5">{formatNumber(d.clicks)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5 text-center">
                    <div className="text-muted-foreground">판매 수</div>
                    <div className="font-bold text-foreground mt-0.5">{formatNumber(d.salesCount)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5 text-center">
                    <div className="text-muted-foreground">매출</div>
                    <div className="font-bold text-foreground mt-0.5">{formatKRW(d.revenue)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5 text-center">
                    <div className="text-muted-foreground">내 수익</div>
                    <div className="font-bold text-emerald-600 mt-0.5">{formatKRW(d.creatorCommission)}</div>
                  </div>
                </div>
                {d.discountCode && (
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs text-muted-foreground">할인코드:</span>
                    <span className="text-xs font-mono font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded">{d.discountCode}</span>
                  </div>
                )}
                {d.trackingLink && (
                  <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 text-xs">
                    <ExternalLink size={12} className="text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground flex-1 truncate">{d.trackingLink}</span>
                    <button data-testid={`button-copy-${d.id}`} onClick={() => copyLink(d.trackingLink!)} className="shrink-0 flex items-center gap-1 text-primary hover:opacity-80">
                      <Copy size={12} />복사
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
