import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/auth-context";
import {
  useListDeals,
  useListCreators,
  useUpdateDealStatus,
  getListDealsQueryKey,
  getGetCreatorDashboardQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatKRW, formatDate } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { Megaphone, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CreatorOffersPage() {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: allCreators = [] } = useListCreators();
  const myCreator = allCreators.find(c => c.userId === currentUser?.id);
  const { data: deals = [] } = useListDeals({ creatorId: myCreator?.id });

  const offered = deals.filter(d => d.status === "proposed" || d.status === "accepted");

  const updateDeal = useUpdateDealStatus({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getListDealsQueryKey() });
        void queryClient.invalidateQueries({ queryKey: getGetCreatorDashboardQueryKey() });
      },
    },
  });

  const accept = (id: string, productName: string) => {
    updateDeal.mutate({ id, data: { status: "accepted" } }, {
      onSuccess: () => toast({ title: "제안 수락", description: `'${productName}' 딜 제안을 수락했습니다.` }),
    });
  };

  const reject = (id: string, productName: string) => {
    updateDeal.mutate({ id, data: { status: "rejected" } }, {
      onSuccess: () => toast({ title: "제안 거절", description: `'${productName}' 딜 제안을 거절했습니다.`, variant: "destructive" }),
    });
  };

  return (
    <AppLayout title="받은 제안" requiredRole="creator">
      <div className="space-y-4">
        {offered.length === 0 ? (
          <EmptyState icon={Megaphone} title="받은 제안 없음" description="링커로부터 제안이 오면 여기에 표시됩니다." />
        ) : (
          <div className="space-y-4">
            {offered.map(d => (
              <div key={d.id} data-testid={`card-offer-${d.id}`} className="bg-card border border-card-border rounded-xl p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="text-base font-semibold text-foreground">{d.productName}</div>
                    <div className="text-sm text-muted-foreground">{d.brandName} · 링커: {d.linkerName}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{formatDate(d.createdAt)}</div>
                  </div>
                  <StatusBadge label={dealStatusLabel[d.status]} variant={getDealStatusVariant(d.status)} />
                </div>

                {d.proposalMessage && (
                  <div className="bg-muted rounded-lg px-4 py-3 text-sm text-foreground mb-4 italic">
                    "{d.proposalMessage}"
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                  <div className="bg-muted rounded-lg p-2.5 text-center">
                    <div className="text-muted-foreground">매출 (현재)</div>
                    <div className="font-semibold text-foreground mt-0.5">{formatKRW(d.revenue)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5 text-center">
                    <div className="text-muted-foreground">내 수익 (현재)</div>
                    <div className="font-semibold text-emerald-600 mt-0.5">{formatKRW(d.creatorCommission)}</div>
                  </div>
                </div>

                {d.status === "proposed" && (
                  <div className="flex gap-2 pt-2 border-t border-border">
                    <button
                      data-testid={`button-accept-${d.id}`}
                      onClick={() => accept(d.id, d.productName)}
                      disabled={updateDeal.isPending}
                      className="flex-1 flex items-center justify-center gap-1.5 text-sm py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
                    >
                      <Check size={15} />수락하기
                    </button>
                    <button
                      data-testid={`button-reject-${d.id}`}
                      onClick={() => reject(d.id, d.productName)}
                      disabled={updateDeal.isPending}
                      className="flex items-center justify-center gap-1.5 text-sm px-4 py-2 bg-destructive/10 text-destructive rounded-lg font-medium hover:bg-destructive/20 transition-colors disabled:opacity-60"
                    >
                      <X size={15} />거절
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
