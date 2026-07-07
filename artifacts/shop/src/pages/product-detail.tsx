import { useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, Package, ShoppingCart, Users, Minus, Plus, ExternalLink, Star, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetProduct,
  useListDeals,
  useListProductReviews,
  useCreateReview,
  getListProductReviewsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatPrice, formatDate } from "@/lib/format";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";

function Stars({ rating, size = 16, className = "" }: { rating: number; size?: number; className?: string }) {
  return (
    <div className={`flex items-center gap-0.5 ${className}`} data-testid="stars-display">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i < rating ? "fill-amber-400 text-amber-400" : "fill-none text-muted-foreground/30"}
        />
      ))}
    </div>
  );
}

function ReviewSection({ productId }: { productId: string }) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const { data: reviews, isLoading } = useListProductReviews(productId);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  const createReview = useCreateReview({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getListProductReviewsQueryKey(productId) });
        setComment("");
        setRating(5);
        setHover(0);
        toast({ title: "구매후기가 등록되었습니다." });
      },
      onError: () => {
        toast({ title: "후기 등록에 실패했습니다. 다시 시도해 주세요." });
      },
    },
  });

  const list = reviews ?? [];
  const average = list.length > 0 ? list.reduce((sum, r) => sum + r.rating, 0) / list.length : 0;

  const handleSubmit = () => {
    if (!comment.trim()) {
      toast({ title: "후기 내용을 입력해 주세요." });
      return;
    }
    createReview.mutate({ data: { productId, rating, comment: comment.trim() } });
  };

  return (
    <div className="mt-12" data-testid="section-product-reviews">
      <div className="flex items-center gap-2 mb-4">
        <Star className="h-5 w-5 text-amber-400" />
        <h2 className="text-lg font-bold">구매후기</h2>
        {!isLoading && <span className="text-sm text-muted-foreground">({list.length}개)</span>}
        {!isLoading && list.length > 0 && (
          <div className="flex items-center gap-1.5 ml-auto">
            <Stars rating={Math.round(average)} />
            <span className="text-sm font-semibold" data-testid="reviews-average">{average.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Write form */}
      {isAuthenticated ? (
        <Card className="mb-6 border-primary/20" data-testid="review-form">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-medium">별점</span>
              <div className="flex items-center gap-0.5" data-testid="review-rating-input">
                {Array.from({ length: 5 }).map((_, i) => {
                  const value = i + 1;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHover(value)}
                      onMouseLeave={() => setHover(0)}
                      className="p-0.5"
                      aria-label={`${value}점`}
                      data-testid={`review-star-${value}`}
                    >
                      <Star
                        className={`h-6 w-6 ${value <= (hover || rating) ? "fill-amber-400 text-amber-400" : "fill-none text-muted-foreground/40"}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
            <Textarea
              placeholder="상품을 사용해 보신 솔직한 후기를 남겨주세요."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="mb-3"
              data-testid="review-comment-input"
            />
            <div className="flex justify-end">
              <Button onClick={handleSubmit} disabled={createReview.isPending} data-testid="button-submit-review">
                <Pencil className="mr-2 h-4 w-4" />
                {createReview.isPending ? "등록 중..." : "후기 등록"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6 border-dashed">
          <CardContent className="py-6 text-center" data-testid="review-login-prompt">
            <p className="text-sm text-muted-foreground mb-3">구매후기를 남기려면 로그인이 필요합니다.</p>
            <Link href="/login">
              <Button variant="outline" size="sm" data-testid="button-review-login">로그인하고 후기 작성</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : list.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground text-sm" data-testid="no-reviews">
            아직 등록된 구매후기가 없습니다. 첫 후기를 남겨보세요.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((review) => (
            <Card key={review.id} data-testid={`review-card-${review.id}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm" data-testid={`review-author-${review.id}`}>{review.authorName}</span>
                    <Stars rating={review.rating} size={14} />
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap" data-testid={`review-comment-${review.id}`}>{review.comment}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function StockBadge({ status }: { status: string }) {
  if (status === "in_stock") return <Badge variant="outline" className="border-success/30 text-success bg-success/5">재고있음</Badge>;
  if (status === "low_stock") return <Badge variant="outline" className="border-warning/30 text-warning bg-warning/5">품절임박</Badge>;
  return <Badge variant="outline" className="border-destructive/30 text-destructive bg-destructive/5">품절</Badge>;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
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
          {/* Gallery */}
          {(() => {
            const gallery = (product.images && product.images.length > 0)
              ? product.images
              : (product.imageUrl ? [product.imageUrl] : []);
            const activeIndex = Math.min(selectedImage, Math.max(0, gallery.length - 1));
            return (
              <div className="flex flex-col gap-3">
                <div className="aspect-square bg-muted rounded-xl overflow-hidden" data-testid="product-image">
                  {gallery.length > 0 ? (
                    <img src={gallery[activeIndex]} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="h-24 w-24 text-muted-foreground/20" />
                    </div>
                  )}
                </div>
                {gallery.length > 1 && (
                  <div className="grid grid-cols-4 gap-3" data-testid="product-thumbnails">
                    {gallery.map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setSelectedImage(i)}
                        className={`aspect-square bg-muted rounded-lg overflow-hidden border-2 transition-colors ${i === activeIndex ? "border-primary" : "border-transparent hover:border-muted-foreground/30"}`}
                        data-testid={`product-thumbnail-${i}`}
                        aria-label={`${product.name} 이미지 ${i + 1}`}
                      >
                        <img src={src} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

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
                      <a href={`/api/deals/${deal.id}/go`} rel="nofollow" className="block mt-2">
                        <Button size="sm" variant="outline" className="w-full border-primary/20" data-testid={`button-deal-link-${deal.id}`}>
                          딜 링크로 구매하기 <ExternalLink className="ml-1 h-3 w-3" />
                        </Button>
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Reviews */}
        <ReviewSection productId={product.id} />

        <div className="mt-8 text-center">
          <Link href="/products">
            <Button variant="outline" data-testid="button-back-to-products">다른 상품 보기</Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
