import { Link, useParams } from "wouter";
import { ArrowLeft, Users, Package, TrendingUp, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetCreator, useListDeals } from "@workspace/api-client-react";
import { formatFollowers, formatPlatform, formatDate, formatPrice } from "@/lib/format";

export default function CreatorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: creator, isLoading: creatorLoading } = useGetCreator(id!);
  const { data: deals, isLoading: dealsLoading } = useListDeals({ creatorId: id! });

  const activeDeals = deals?.filter(d => d.status === "in_progress") ?? [];

  if (creatorLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <Skeleton className="h-6 w-32 mb-6" />
          <div className="flex gap-4 mb-6">
            <Skeleton className="w-20 h-20 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!creator) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-24 text-center" data-testid="creator-not-found">
          <Users className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2">크리에이터를 찾을 수 없습니다</h2>
          <Link href="/creators"><Button variant="outline">크리에이터 목록으로</Button></Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-3xl" data-testid="page-creator-detail">
        <Link href="/creators">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2 text-muted-foreground hover:text-foreground" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" /> 크리에이터 목록
          </Button>
        </Link>

        {/* Profile */}
        <Card className="mb-8" data-testid="creator-profile">
          <CardContent className="p-6">
            <div className="flex items-start gap-5">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center shrink-0 overflow-hidden">
                {creator.avatarUrl ? (
                  <img
                    src={creator.avatarUrl}
                    alt={creator.channelName}
                    className="w-full h-full object-cover"
                    data-testid="creator-avatar"
                  />
                ) : (
                  <Users className="h-10 w-10 text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-start gap-2 mb-1">
                  <h1 className="text-2xl font-bold" data-testid="creator-channel-name">{creator.channelName}</h1>
                  <Badge variant="secondary">{formatPlatform(creator.platform)}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{creator.category}</p>
                {creator.profileUrl && (
                  <a
                    href={creator.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mb-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    data-testid="button-creator-profile"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {formatPlatform(creator.platform)} 채널 방문
                  </a>
                )}
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center bg-muted/50 rounded-lg py-3">
                    <p className="text-lg font-bold text-primary" data-testid="creator-followers">{formatFollowers(creator.followers)}</p>
                    <p className="text-xs text-muted-foreground">팔로워</p>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg py-3">
                    <p className="text-lg font-bold text-primary">{creator.totalCampaigns ?? 0}</p>
                    <p className="text-xs text-muted-foreground">총 캠페인</p>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg py-3">
                    <p className="text-lg font-bold text-primary">{activeDeals.length}</p>
                    <p className="text-xs text-muted-foreground">진행 딜</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Deals */}
        <div data-testid="section-creator-deals">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold">진행 중인 딜</h2>
            {!dealsLoading && <span className="text-sm text-muted-foreground">({activeDeals.length}개)</span>}
          </div>

          {dealsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36" />)}
            </div>
          ) : activeDeals.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center" data-testid="no-active-deals">
                <Package className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">현재 진행 중인 딜이 없습니다.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeDeals.map(deal => (
                <Card key={deal.id} className="border-primary/20" data-testid={`deal-card-${deal.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <Link href={`/products/${deal.productId}`}>
                          <h3 className="font-semibold hover:text-primary transition-colors cursor-pointer" data-testid={`deal-product-name-${deal.id}`}>{deal.productName}</h3>
                        </Link>
                        <p className="text-xs text-muted-foreground">{deal.brandName} · {formatDate(deal.createdAt)}</p>
                      </div>
                      <Badge variant="outline" className="text-xs border-primary/30 text-primary shrink-0">진행중</Badge>
                    </div>

                    <Separator className="my-3" />

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">판매량</p>
                        <p className="font-semibold">{deal.salesCount.toLocaleString()}건</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">매출</p>
                        <p className="font-semibold">{formatPrice(deal.revenue)}</p>
                      </div>
                    </div>

                    {deal.discountCode && (
                      <div className="mt-3 bg-primary/5 rounded-lg px-3 py-2 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">할인코드</span>
                        <span className="font-mono font-bold text-primary text-sm" data-testid={`discount-code-${deal.id}`}>{deal.discountCode}</span>
                      </div>
                    )}

                    <Link href={`/products/${deal.productId}`} className="block mt-3">
                      <Button size="sm" variant="outline" className="w-full" data-testid={`button-deal-product-${deal.id}`}>
                        상품 보기
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
