import { Link } from "wouter";
import {
  ArrowRight,
  TrendingUp,
  Users,
  Package,
  Search,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Tag,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListProducts, useListCreators, useListDeals } from "@workspace/api-client-react";
import type { Product, Creator, Deal } from "@workspace/api-client-react";
import { formatPrice, formatFollowers, formatPlatform } from "@/lib/format";
import { useCart } from "@/hooks/use-cart";

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  return (
    <Card className="group overflow-hidden border hover:shadow-md transition-shadow" data-testid={`product-card-${product.id}`}>
      <div className="aspect-square bg-muted relative overflow-hidden">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        {product.stockStatus === "low_stock" && (
          <Badge className="absolute top-2 left-2 bg-warning text-warning-foreground text-xs" data-testid="badge-low-stock">품절임박</Badge>
        )}
        {product.stockStatus === "out_of_stock" && (
          <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs" data-testid="badge-out-of-stock">품절</Badge>
        )}
      </div>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground mb-1">{product.brandName}</p>
        <h3 className="font-semibold text-sm leading-snug mb-2 line-clamp-2">{product.name}</h3>
        <p className="font-bold text-primary">{formatPrice(product.price)}</p>
        {(product.activeDeals ?? 0) > 0 && (
          <p className="text-xs text-muted-foreground mt-1">{product.activeDeals}개 딜 진행중</p>
        )}
        <div className="mt-3 flex gap-2">
          <Link href={`/products/${product.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full" data-testid={`button-product-detail-${product.id}`}>상세보기</Button>
          </Link>
          <Button
            size="sm"
            onClick={() => addItem({ productId: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl ?? undefined, brandName: product.brandName ?? undefined })}
            disabled={product.stockStatus === "out_of_stock"}
            data-testid={`button-add-cart-${product.id}`}
          >
            담기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CreatorCard({ creator }: { creator: Creator }) {
  return (
    <Link href={`/creators/${creator.id}`} data-testid={`creator-card-${creator.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{creator.channelName}</p>
            <p className="text-xs text-muted-foreground">{formatPlatform(creator.platform)} · {formatFollowers(creator.followers)}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{creator.category}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function DealBanner({ deal }: { deal: Deal }) {
  return (
    <Card className="border-primary/20 bg-primary/5" data-testid={`deal-banner-${deal.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-primary font-medium mb-1">{deal.creatorName} 진행중</p>
            <h4 className="font-semibold text-sm leading-snug">{deal.productName}</h4>
            {deal.discountCode && (
              <p className="text-xs text-muted-foreground mt-1">할인코드: <span className="font-mono font-semibold text-foreground">{deal.discountCode}</span></p>
            )}
          </div>
          <Badge variant="outline" className="text-xs border-primary/30 text-primary shrink-0">진행중</Badge>
        </div>
        <Link href={`/products/${deal.productId}`}>
          <Button size="sm" variant="outline" className="mt-3 w-full border-primary/20 hover:bg-primary/10" data-testid={`button-deal-view-${deal.id}`}>상품 보기</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default function HomePage() {
  const { data: products, isLoading: productsLoading } = useListProducts({ status: "active" });
  const { data: creators, isLoading: creatorsLoading } = useListCreators({});
  const { data: deals, isLoading: dealsLoading } = useListDeals({ status: "in_progress" });

  const featuredProducts = Array.isArray(products) ? products.slice(0, 6) : [];
  const featuredCreators = Array.isArray(creators) ? creators.slice(0, 4) : [];
  const featuredDeals = Array.isArray(deals) ? deals.slice(0, 3) : [];

  return (
    <AppLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 border-b" data-testid="section-hero">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-2xl">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">크리에이터 공동구매</Badge>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground leading-tight mb-4">
              크리에이터가 직접 선별한<br />
              특별한 공동구매
            </h1>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              믿을 수 있는 크리에이터가 추천하는 상품을 특별 혜택가로 만나보세요. 지금 진행 중인 공동구매에 참여하세요.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products">
                <Button size="lg" data-testid="button-hero-browse">전체 상품 보기 <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </Link>
              <Link href="/creators">
                <Button size="lg" variant="outline" data-testid="button-hero-creators">크리에이터 보기</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b bg-muted/30" data-testid="section-stats">
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-primary">{products?.length ?? 0}+</p>
              <p className="text-xs text-muted-foreground mt-0.5">진행 상품</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-primary">{creators?.length ?? 0}+</p>
              <p className="text-xs text-muted-foreground mt-0.5">파트너 크리에이터</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-primary">{deals?.length ?? 0}+</p>
              <p className="text-xs text-muted-foreground mt-0.5">진행 중 딜</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-14" data-testid="section-how-it-works">
        <div className="text-center max-w-xl mx-auto mb-10">
          <Badge className="mb-3 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">이용 방법</Badge>
          <h2 className="text-2xl md:text-3xl font-bold mb-3">3단계로 시작하는 공동구매</h2>
          <p className="text-muted-foreground">복잡한 과정 없이 간단하게 크리에이터 추천 상품을 만나보세요.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Search, step: "01", title: "상품 둘러보기", desc: "크리에이터가 직접 선별한 다양한 상품을 카테고리별로 탐색하세요." },
            { icon: ShoppingBag, step: "02", title: "장바구니 담기", desc: "마음에 드는 상품을 장바구니에 담고 공동구매 혜택가를 확인하세요." },
            { icon: Truck, step: "03", title: "주문 & 배송", desc: "간편하게 주문하고 빠르고 안전하게 상품을 받아보세요." },
          ].map(({ icon: Icon, step, title, desc }) => (
            <Card key={step} className="relative border hover:shadow-md transition-shadow" data-testid={`how-step-${step}`}>
              <CardContent className="p-6">
                <span className="absolute top-4 right-5 text-4xl font-bold text-primary/10">{step}</span>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Active Deals */}
      {(dealsLoading || featuredDeals.length > 0) && (
        <section className="container mx-auto px-4 py-12" data-testid="section-active-deals">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">진행 중 딜</h2>
            </div>
            <Link href="/products">
              <Button variant="ghost" size="sm" data-testid="button-view-all-deals">전체 보기 <ArrowRight className="ml-1 h-4 w-4" /></Button>
            </Link>
          </div>
          {dealsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredDeals.map(deal => <DealBanner key={deal.id} deal={deal} />)}
            </div>
          )}
        </section>
      )}

      {/* Featured Products */}
      <section className="container mx-auto px-4 py-12" data-testid="section-featured-products">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">인기 상품</h2>
          <Link href="/products">
            <Button variant="ghost" size="sm" data-testid="button-view-all-products">전체 보기 <ArrowRight className="ml-1 h-4 w-4" /></Button>
          </Link>
        </div>
        {productsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64" />)}
          </div>
        ) : featuredProducts.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">등록된 상품이 없습니다.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {featuredProducts.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      {/* Why Sellink */}
      <section className="bg-muted/30 border-y" data-testid="section-why-sellink">
        <div className="container mx-auto px-4 py-14">
          <div className="text-center max-w-xl mx-auto mb-10">
            <Badge className="mb-3 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">Sellink만의 강점</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">왜 Sellink일까요?</h2>
            <p className="text-muted-foreground">크리에이터와 함께하는 믿을 수 있는 공동구매 경험을 제공합니다.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: ShieldCheck, title: "검증된 상품", desc: "크리에이터가 직접 사용하고 추천한 신뢰할 수 있는 상품만 엄선합니다." },
              { icon: Tag, title: "공동구매 혜택가", desc: "함께 구매하여 더 합리적인 가격으로 원하는 상품을 만나보세요." },
              { icon: Sparkles, title: "큐레이션", desc: "수많은 상품 중 크리에이터의 안목으로 선별된 제품을 제안합니다." },
            ].map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="border bg-background" data-testid={`why-card-${title}`}>
                <CardContent className="p-6 flex gap-4">
                  <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1.5">{title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Creators */}
      <section className="container mx-auto px-4 py-12 border-t" data-testid="section-featured-creators">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">파트너 크리에이터</h2>
          <Link href="/creators">
            <Button variant="ghost" size="sm" data-testid="button-view-all-creators">전체 보기 <ArrowRight className="ml-1 h-4 w-4" /></Button>
          </Link>
        </div>
        {creatorsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
          </div>
        ) : featuredCreators.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">등록된 크리에이터가 없습니다.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredCreators.map(creator => <CreatorCard key={creator.id} creator={creator} />)}
          </div>
        )}
      </section>

      {/* Final CTA */}
      <section className="bg-primary" data-testid="section-cta">
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-3">
            지금 바로 공동구매를 시작하세요
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-lg mx-auto">
            크리에이터가 추천하는 특별한 상품을 합리적인 가격으로 만나보세요.
          </p>
          <Link href="/products">
            <Button size="lg" variant="secondary" data-testid="button-cta-browse">
              전체 상품 보기 <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </AppLayout>
  );
}
