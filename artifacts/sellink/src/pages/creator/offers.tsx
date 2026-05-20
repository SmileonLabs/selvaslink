import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/AuthContext";
import { mockDeals } from "@/data/mockDeals";
import { mockCreators } from "@/data/mockCreators";
import { mockProducts } from "@/data/mockProducts";
import { formatKRW, formatDate, formatPercent } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { Megaphone, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CreatorOffersPage() {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const myCreator = mockCreators.find(c => c.userId === currentUser?.id);
  const offered = mockDeals.filter(d => d.creatorId === myCreator?.id && (d.status === "proposed" || d.status === "accepted"));

  const accept = (productName: string) => toast({ title: "제안 수락", description: `'${productName}' 딜 제안을 수락했습니다.` });
  const reject = (productName: string) => toast({ title: "제안 거절", description: `'${productName}' 딜 제안을 거절했습니다.`, variant: "destructive" });

  return (
    <AppLayout title="받은 제안" requiredRole="creator">
      <div className="space-y-4">
        {offered.length === 0 ? (
          <EmptyState icon={Megaphone} title="받은 제안 없음" description="링커로부터 제안이 오면 여기에 표시됩니다." />
        ) : (
          <div className="space-y-4">
            {offered.map(d => {
              const product = mockProducts.find(p => p.id === d.productId);
              return (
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

                  {product && (
                    <div className="grid grid-cols-3 gap-3 text-xs mb-4">
                      <div className="bg-muted rounded-lg p-2.5 text-center">
                        <div className="text-muted-foreground">판매가</div>
                        <div className="font-semibold text-foreground mt-0.5">{formatKRW(product.price)}</div>
                      </div>
                      <div className="bg-muted rounded-lg p-2.5 text-center">
                        <div className="text-muted-foreground">커미션율</div>
                        <div className="font-semibold text-emerald-600 mt-0.5">{formatPercent(product.commissionRate)}</div>
                      </div>
                      <div className="bg-muted rounded-lg p-2.5 text-center">
                        <div className="text-muted-foreground">내 수익 (건당)</div>
                        <div className="font-semibold text-foreground mt-0.5">{formatKRW(Math.round(product.price * product.commissionRate / 100 / 2))}</div>
                      </div>
                    </div>
                  )}

                  {d.status === "proposed" && (
                    <div className="flex gap-2 pt-2 border-t border-border">
                      <button data-testid={`button-accept-${d.id}`} onClick={() => accept(d.productName)} className="flex-1 flex items-center justify-center gap-1.5 text-sm py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity">
                        <Check size={15} />수락하기
                      </button>
                      <button data-testid={`button-reject-${d.id}`} onClick={() => reject(d.productName)} className="flex items-center justify-center gap-1.5 text-sm px-4 py-2 bg-destructive/10 text-destructive rounded-lg font-medium hover:bg-destructive/20 transition-colors">
                        <X size={15} />거절
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
