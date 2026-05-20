import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { mockDeals } from "@/data/mockDeals";
import { mockCreators } from "@/data/mockCreators";
import { mockSettlements } from "@/data/mockSettlements";
import { formatKRW, formatDate } from "@/utils/format";
import { getDealStatusVariant, dealStatusLabel } from "@/utils/status";
import { Handshake, Users, TrendingUp, Wallet } from "lucide-react";
import { Link } from "wouter";

export default function LinkerDashboard() {
  const { currentUser } = useAuth();
  const myDeals = mockDeals.filter(d => d.linkerId === currentUser?.id);
  const myCreators = mockCreators.filter(c => c.linkerId === currentUser?.id);
  const mySettlements = mockSettlements.filter(s => s.userId === currentUser?.id);

  const totalRevenue = myDeals.reduce((s, d) => s + d.revenue, 0);
  const totalCommission = myDeals.reduce((s, d) => s + d.linkerCommission, 0);
  const activeDeals = myDeals.filter(d => d.status === "in_progress").length;
  const pendingSettlement = mySettlements.filter(s => s.status === "pending").reduce((s, x) => s + x.amount, 0);

  const recentDeals = [...myDeals].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5);

  return (
    <AppLayout title="링커 대시보드" requiredRole="linker">
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="진행 중 딜" value={activeDeals} icon={Handshake} iconColor="text-primary" />
          <StatCard label="관리 크리에이터" value={myCreators.length} icon={Users} iconColor="text-emerald-600" />
          <StatCard label="총 거래액" value={formatKRW(totalRevenue)} icon={TrendingUp} iconColor="text-violet-600" />
          <StatCard label="총 수익" value={formatKRW(totalCommission)} icon={Wallet} iconColor="text-amber-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-card border border-card-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-foreground">최근 딜 현황</h2>
              <Link href="/linker/deals" className="text-xs text-primary hover:underline">전체보기</Link>
            </div>
            <div className="space-y-2">
              {recentDeals.map(d => (
                <div key={d.id} data-testid={`row-deal-${d.id}`} className="flex items-center justify-between gap-3 py-2.5 border-b border-border last:border-0">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">{d.productName}</div>
                    <div className="text-xs text-muted-foreground">{d.creatorName} · {formatDate(d.createdAt)}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-sm font-semibold text-foreground whitespace-nowrap">{formatKRW(d.revenue)}</div>
                      <div className="text-xs text-muted-foreground">수익 {formatKRW(d.linkerCommission)}</div>
                    </div>
                    <StatusBadge label={dealStatusLabel[d.status]} variant={getDealStatusVariant(d.status)} />
                  </div>
                </div>
              ))}
              {recentDeals.length === 0 && <div className="text-center py-8 text-muted-foreground text-sm">진행 중 딜 없음</div>}
            </div>
          </div>

          <div className="bg-card border border-card-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-foreground">내 크리에이터</h2>
              <Link href="/linker/creators" className="text-xs text-primary hover:underline">전체보기</Link>
            </div>
            <div className="space-y-2">
              {myCreators.slice(0, 5).map(c => (
                <div key={c.id} data-testid={`row-creator-${c.id}`} className="flex items-center justify-between gap-3 py-2 border-b border-border last:border-0">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">{c.channelName}</div>
                    <div className="text-xs text-muted-foreground">{c.category} · {(c.followers / 1000).toFixed(0)}K</div>
                  </div>
                  <div className="text-xs text-muted-foreground shrink-0">딜 {c.activeDeals}건</div>
                </div>
              ))}
              {myCreators.length === 0 && <div className="text-center py-8 text-muted-foreground text-sm">크리에이터 없음</div>}
            </div>
          </div>
        </div>

        {pendingSettlement > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-amber-800 text-sm">정산 대기 중</div>
              <div className="text-xs text-amber-700 mt-0.5">{formatKRW(pendingSettlement)} 정산 신청이 처리 대기 중입니다.</div>
            </div>
            <Link
              href="/linker/settlements"
              className="inline-flex items-center text-xs px-3 py-1.5 bg-amber-200 text-amber-800 rounded-lg font-medium hover:bg-amber-300 whitespace-nowrap"
            >
              정산 확인
            </Link>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
