import { useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, Package, ShoppingCart, Users, Minus, Plus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetProduct, useListDeals } from "@workspace/api-client-react";
import { formatPrice, formatDate } from "@/lib/format";
import { useCart } from "@/hooks/use-cart";

function StockBadge({ status }: { status: string }) {
  if (status === "in_stock") return <Badge variant="outline" className="border-success/30 text-success bg-success/5">재고있음</Badge>;
  if (status === "low_stock") return <Badge variant="outline" className="border-warning/30 text-warning bg-warning/5">품절임박</Badge>;
  return <Badge variant="outline" className="border-destructive/30 text-destructive bg-destructive/5">품절</Badge>;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  const { data: product, isLoading: productLoading } = useGetProduct(id!);
  const { data: deals, isLoading: dealsLoading } = useListDeals({ productId: id! });

  const activeDeals = deals?.filter(d => d.status === "in_progress") ?? [];

  const handleAddToCart = () => {
    if (!product) return;
    addItem({ productId: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl ?? undefined, brandName: product.brandName ?? undefined, quantity });
  };

  if (productLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <Skeleton className="h-6 w-32 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Skeleton className="aspect-square" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!product) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-24 text-center" data-testid="product-not-found">
          <Package className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2">상품을 찾을 수 없습니다</h2>
          <Link href="/products"><Button variant="outline">전체 상품 보기</Button></Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-5xl" data-testid="page-product-detail">
        {/* Breadcrumb */}
        <Link href="/products">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2 text-muted-foreground hover:text-foreground" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" /> 전체 상품
          </Button>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Image */}
          <div className="aspect-square bg-muted rounded-xl overflow-hidden" data-testid="product-image">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="h-24 w-24 text-muted-foreground/20" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex items-start gap-2 mb-2">
              <Badge variant="secondary" className="text-xs shrink-0">{product.category}</Badge>
              <StockBadge status={product.stockStatus} />
            </div>
            <p className="text-sm text-muted-foreground mb-1" data-testid="product-brand">{product.brandName}</p>
            <h1 className="text-2xl font-bold mb-3 leading-snug" data-testid="product-name">{product.name}</h1>
            <p className="text-3xl font-bold text-primary mb-4" data-testid="product-price">{formatPrice(product.price)}</p>

            <Separator className="my-4" />

            <p className="text-sm text-foreground/80 leading-relaxed mb-4" data-testid="product-description">{product.description}</p>

            {product.sellingPoints && product.sellingPoints.length > 0 && (
              <ul className="space-y-1 mb-4" data-testid="product-selling-points">
                {product.sellingPoints.map((point, i) => (
                  <li key={i} className="text-sm text-foreground/80 flex items-start gap-2">
                    <span className="text-primary mt-0.5">·</span> {point}
                  </li>
                ))}
              </ul>
            )}

            {product.targetCustomer && (
              <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-4" data-testid="product-target">추천 대상: {product.targetCustomer}</p>
            )}

            <Separator className="my-4" />

            {/* Quantity */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm font-medium">수량</span>
              <div className="flex items-center border rounded-lg" data-testid="quantity-control">
                <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(q => Math.max(1, q - 1))} data-testid="button-quantity-minus">
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-10 text-center text-sm font-medium" data-testid="quantity-value">{quantity}</span>
                <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(q => q + 1)} data-testid="button-quantity-plus">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <span className="text-sm text-muted-foreground ml-auto font-semibold">{formatPrice(product.price * quantity)}</span>
            </div>

            <div className="flex gap-2">
              <Button
                className="flex-1"
                size="lg"
                onClick={handleAddToCart}
                disabled={product.stockStatus === "out_of_stock"}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="mr-2 h-5 w-5" /> 장바구니 담기
              </Button>
              {product.salesLink && (
                <a href={product.salesLink} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" variant="outline" data-testid="button-sales-link"><ExternalLink className="h-5 w-5" /></Button>
                </a>
              )}
            </div>

            {product.caution && (
              <p className="text-xs text-muted-foreground mt-4 bg-muted/50 rounded-lg px-3 py-2 leading-relaxed" data-testid="product-caution">주의사항: {product.caution}</p>
            )}
          </div>
        </div>

        {/* Active Deals */}
        <div data-testid="section-product-deals">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold">이 상품의 크리에이터 딜</h2>
            {!dealsLoading && <span className="text-sm text-muted-foreground">({activeDeals.length}개)</span>}
          </div>

          {dealsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
            </div>
          ) : activeDeals.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center text-muted-foreground text-sm" data-testid="no-deals">
                현재 진행 중인 크리에이터 딜이 없습니다.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeDeals.map(deal => (
                <Card key={deal.id} className="border-primary/20 bg-primary/5" data-testid={`deal-card-${deal.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-sm">{deal.creatorName}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(deal.createdAt)} 시작</p>
                      </div>
                      <Badge variant="outline" className="text-xs border-primary/30 text-primary">진행중</Badge>
                    </div>
                    {deal.discountCode && (
                      <div className="bg-background rounded-md px-3 py-2 mt-2">
                        <p className="text-xs text-muted-foreground">할인코드</p>
                        <p className="font-mono font-bold text-primary" data-testid={`discount-code-${deal.id}`}>{deal.discountCode}</p>
                      </div>
                    )}
                    {deal.trackingLink && (
                      <a href={deal.trackingLink} target="_blank" rel="noopener noreferrer" className="block mt-2">
                        <Button size="sm" variant="outline" className="w-full border-primary/20" data-testid={`button-deal-link-${deal.id}`}>
                          딜 링크로 이동 <ExternalLink className="ml-1 h-3 w-3" />
                        </Button>
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <Link href="/products">
            <Button variant="outline" data-testid="button-back-to-products">다른 상품 보기</Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
