import { AppLayout } from "@/components/layout/AppLayout";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/auth-context";
import { useListCreators } from "@workspace/api-client-react";
import { formatKRW, formatFollowers } from "@/utils/format";
import { platformLabel } from "@/utils/status";
import { Star, Instagram, Youtube, Music } from "lucide-react";

const PlatformIcon = ({ platform }: { platform: string }) => {
  if (platform === "instagram") return <Instagram size={14} className="text-pink-500" />;
  if (platform === "youtube") return <Youtube size={14} className="text-red-500" />;
  if (platform === "tiktok") return <Music size={14} className="text-foreground" />;
  return null;
};

export default function LinkerCreatorsPage() {
  const { currentUser } = useAuth();
  const { data: creators = [] } = useListCreators({ linkerId: currentUser?.id });

  return (
    <AppLayout title="내 크리에이터" requiredRole="linker">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">총 {creators.length}명의 크리에이터를 관리 중입니다.</p>
        </div>

        {creators.length === 0 ? (
          <EmptyState icon={Star} title="관리 중인 크리에이터 없음" description="크리에이터를 추가해 딜을 제안하세요." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {creators.map(c => (
              <div key={c.id} data-testid={`card-creator-${c.id}`} className="bg-card border border-card-border rounded-xl p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-base">
                    {c.channelName.replace("@", "")[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <PlatformIcon platform={c.platform} />
                      <span className="text-sm font-semibold text-foreground truncate">{c.channelName}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">{c.category} · {platformLabel[c.platform]}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-muted rounded-lg py-2">
                    <div className="text-xs text-muted-foreground">팔로워</div>
                    <div className="text-sm font-bold text-foreground mt-0.5">{formatFollowers(c.followers ?? 0)}</div>
                  </div>
                  <div className="bg-muted rounded-lg py-2">
                    <div className="text-xs text-muted-foreground">캠페인</div>
                    <div className="text-sm font-bold text-foreground mt-0.5">{c.totalCampaigns ?? 0}</div>
                  </div>
                  <div className="bg-muted rounded-lg py-2">
                    <div className="text-xs text-muted-foreground">진행 딜</div>
                    <div className="text-sm font-bold text-foreground mt-0.5">{c.activeDeals ?? 0}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="text-xs text-muted-foreground">총 수익</div>
                  <div className="text-sm font-semibold text-foreground">{formatKRW(c.totalRevenue ?? 0)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
