import { useState } from "react";
import { Link } from "wouter";
import { Users, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListCreators } from "@workspace/api-client-react";
import type { Creator } from "@workspace/api-client-react";
import { formatFollowers, formatPlatform } from "@/lib/format";

const PLATFORMS = ["전체", "instagram", "youtube", "tiktok", "blog", "other"];

function CreatorCard({ creator }: { creator: Creator }) {
  return (
    <Card className="hover:shadow-md transition-shadow h-full flex flex-col">
      <CardContent className="p-5 flex flex-col flex-1">
        <Link
          href={`/creators/${creator.id}`}
          className="block cursor-pointer"
          data-testid={`creator-card-${creator.id}`}
        >
          <div className="flex items-start gap-4 mb-3">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0 overflow-hidden">
              {creator.avatarUrl ? (
                <img
                  src={creator.avatarUrl}
                  alt={creator.channelName}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  data-testid={`creator-avatar-${creator.id}`}
                />
              ) : (
                <Users className="h-7 w-7 text-primary" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold truncate" data-testid={`creator-name-${creator.id}`}>{creator.channelName}</p>
              <p className="text-sm text-muted-foreground">{formatPlatform(creator.platform)}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-3">
            <Badge variant="secondary" className="text-xs">{creator.category}</Badge>
            <Badge variant="outline" className="text-xs">{formatPlatform(creator.platform)}</Badge>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-muted/50 rounded-lg py-2">
              <p className="text-sm font-bold text-primary">{formatFollowers(creator.followers)}</p>
              <p className="text-xs text-muted-foreground">팔로워</p>
            </div>
            <div className="bg-muted/50 rounded-lg py-2">
              <p className="text-sm font-bold text-primary">{creator.activeDeals ?? 0}</p>
              <p className="text-xs text-muted-foreground">진행 딜</p>
            </div>
          </div>
        </Link>
        {creator.profileUrl && (
          <a
            href={creator.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
            data-testid={`creator-external-${creator.id}`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {formatPlatform(creator.platform)} 채널 방문
          </a>
        )}
      </CardContent>
    </Card>
  );
}

export default function CreatorsPage() {
  const [platform, setPlatform] = useState("전체");
  const { data: creators, isLoading } = useListCreators({});

  const filtered = platform === "전체"
    ? creators ?? []
    : (creators ?? []).filter(c => c.platform === platform);

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8" data-testid="page-creators">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">파트너 크리에이터</h1>
          <p className="text-muted-foreground text-sm">신뢰할 수 있는 크리에이터와 함께하는 공동구매</p>
        </div>

        {/* Platform Filter */}
        <div className="flex flex-wrap gap-2 mb-6" data-testid="platform-filters">
          {PLATFORMS.map(p => (
            <Button
              key={p}
              variant={platform === p ? "default" : "outline"}
              size="sm"
              onClick={() => setPlatform(p)}
              data-testid={`filter-platform-${p}`}
            >
              {p === "전체" ? "전체" : formatPlatform(p)}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24" data-testid="empty-creators">
            <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">해당 플랫폼의 크리에이터가 없습니다.</p>
            <Button variant="outline" className="mt-4" onClick={() => setPlatform("전체")} data-testid="button-reset-platform">전체 보기</Button>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4" data-testid="creator-count">총 {filtered.length}명</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map(creator => <CreatorCard key={creator.id} creator={creator} />)}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
