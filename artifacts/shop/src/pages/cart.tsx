import { Link } from "wouter";
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AppLayout } from "@/components/layout/AppLayout";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart();

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-3xl" data-testid="page-cart">
        <div className="flex items-center gap-3 mb-8">
          <ShoppingCart className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">장바구니</h1>
          {items.length > 0 && <span className="text-sm text-muted-foreground">({items.length}개 상품)</span>}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-24" data-testid="empty-cart">
            <Package className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">장바구니가 비어있습니다</h2>
            <p className="text-muted-foreground text-sm mb-6">관심있는 상품을 담아보세요</p>
            <Link href="/products">
              <Button data-testid="button-browse-products">상품 보러가기</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Items */}
            <div className="space-y-3" data-testid="cart-items">
              {items.map(item => (
                <Card key={item.productId} data-testid={`cart-item-${item.productId}`}>
                  <CardContent className="p-4 flex gap-4 items-center">
                    <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden shrink-0">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="h-6 w-6 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">{item.brandName}</p>
                      <Link href={`/products/${item.productId}`}>
                        <p className="font-semibold text-sm line-clamp-2 hover:text-primary cursor-pointer" data-testid={`cart-item-name-${item.productId}`}>{item.name}</p>
                      </Link>
                      <p className="text-primary font-bold text-sm mt-1">{formatPrice(item.price)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => removeItem(item.productId)}
                        data-testid={`button-remove-${item.productId}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <div className="flex items-center border rounded-lg">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          data-testid={`button-decrease-${item.productId}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm" data-testid={`quantity-${item.productId}`}>{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          data-testid={`button-increase-${item.productId}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Summary */}
            <Card data-testid="cart-summary">
              <CardContent className="p-5">
                <h2 className="font-semibold mb-4">주문 요약</h2>
                <div className="space-y-2 text-sm">
                  {items.map(item => (
                    <div key={item.productId} className="flex justify-between text-muted-foreground">
                      <span className="truncate max-w-[200px]">{item.name} × {item.quantity}</span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between font-bold text-base" data-testid="cart-total">
                  <span>합계</span>
                  <span className="text-primary">{formatPrice(totalPrice)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">배송비 별도</p>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={clearCart}
                className="text-destructive border-destructive/30 hover:bg-destructive/5"
                data-testid="button-clear-cart"
              >
                전체 삭제
              </Button>
              <Link href="/checkout" className="flex-1">
                <Button size="lg" className="w-full" data-testid="button-checkout">
                  주문하기 <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
