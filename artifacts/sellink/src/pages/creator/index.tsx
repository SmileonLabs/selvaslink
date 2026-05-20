import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { mockDeals } from "@/data/mockDeals";
import { mockCreators } from "@/data/mockCreators";
import { mockSettlements } from "@/data/mockSettlements";
import { formatKRW, formatDate } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { Megaphone, TrendingUp, Wallet, Star } from "lucide-react";
import { Link } from "wouter";

export default function CreatorDashboard() {
  const { currentUser } = useAuth();
  const myCreator = mockCreators.find(c => c.userId === currentUser?.id);
  const myDeals = mockDeals.filter(d => d.creatorId === myCreator?.id);
  const mySettlements = mockSettlements.filter(s => s.userId === currentUser?.id);

  const activeDeals = myDeals.filter(d => d.status === "in_progress").length;
  const proposedDeals = myDeals.filter(d => d.status === "proposed").length;
  const totalRevenue = myDeals.reduce((s, d) => s + d.creatorCommission, 0);
  const pendingPay = mySettlements.filter(s => s.status === "pending").reduce((s, x) => s + x.amount, 0);

  const recentDeals = [...myDeals].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 4);

  return (
    <AppLayout title="크리에이터 대시보드" requiredRole="creator">
      <div className="space-y-5">
        {myCreator && (
          <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5 flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shrink-0">
              {myCreator.channelName.replace("@", "")[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold text-foreground truncate">{myCreator.channelName}</div>
              <div className="text-sm text-muted-foreground">{myCreator.category} · 팔로워 {(myCreator.followers / 1000).toFixed(0)}K</div>
              <div className="text-xs text-muted-foreground mt-0.5">링커: {myCreator.linkerName}</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="받은 제안" value={proposedDeals} icon={Megaphone} iconColor="text-primary" />
          <StatCard label="진행 중 캠페인" value={activeDeals} icon={Star} iconColor="text-emerald-600" />
          <StatCard label="누적 수익" value={formatKRW(totalRevenue)} icon={TrendingUp} iconColor="text-violet-600" />
          <StatCard label="정산 대기" value={formatKRW(pendingPay)} icon={Wallet} iconColor="text-amber-600" />
        </div>

        <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-sm text-foreground">최근 딜</h2>
            <Link href="/creator/campaigns" className="text-xs text-primary hover:underline">전체보기</Link>
          </div>
          {recentDeals.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">진행 중인 딜이 없습니다</div>
          ) : (
            <div className="space-y-2">
              {recentDeals.map(d => (
                <div key={d.id} data-testid={`row-deal-${d.id}`} className="flex items-center justify-between gap-3 py-2.5 border-b border-border last:border-0">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">{d.productName}</div>
                    <div className="text-xs text-muted-foreground">{d.brandName} · {formatDate(d.createdAt)}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-sm font-semibold text-emerald-600 whitespace-nowrap">{formatKRW(d.creatorCommission)}</div>
                      <div className="text-xs text-muted-foreground">내 수익</div>
                    </div>
                    <StatusBadge label={dealStatusLabel[d.status]} variant={getDealStatusVariant(d.status)} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {proposedDeals > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-blue-800 text-sm">새로운 제안 {proposedDeals}건</div>
              <div className="text-xs text-blue-700 mt-0.5">링커로부터 새로운 딜 제안이 도착했습니다.</div>
            </div>
            <Link
              href="/creator/offers"
              className="inline-flex items-center text-xs px-3 py-1.5 bg-blue-200 text-blue-800 rounded-lg font-medium hover:bg-blue-300 whitespace-nowrap"
            >
              확인하기
            </Link>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
