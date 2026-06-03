import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { Package, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { formatPrice, formatDate } from "@/lib/format";

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "입금 대기",
  paid: "결제 완료",
  preparing: "상품 준비중",
  shipping: "배송중",
  delivered: "배송 완료",
  cancelled: "취소됨",
};

export default function OrdersPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/login?redirect=/orders");
    }
  }, [authLoading, isAuthenticated, setLocation]);

  const { data: orders, isLoading } = useListOrders({ query: { queryKey: getListOrdersQueryKey(), enabled: isAuthenticated } });

  if (authLoading || !isAuthenticated) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-24 text-center" data-testid="orders-loading">
          <p className="text-muted-foreground">불러오는 중...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-3xl" data-testid="page-orders">
        <div className="flex items-center gap-3 mb-8">
          <Package className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">주문 내역</h1>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground text-center py-16" data-testid="orders-fetching">불러오는 중...</p>
        ) : !orders || orders.length === 0 ? (
          <div className="text-center py-24" data-testid="empty-orders">
            <Package className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">주문 내역이 없습니다</h2>
            <p className="text-muted-foreground text-sm mb-6">첫 주문을 시작해보세요</p>
            <Link href="/products">
              <Button data-testid="button-browse-products">상품 보러가기</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3" data-testid="orders-list">
            {orders.map(order => (
              <Link key={order.id} href={`/orders/${order.id}`}>
                <Card className="hover:border-primary/40 transition-colors cursor-pointer" data-testid={`order-card-${order.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium" data-testid={`order-number-${order.id}`}>{order.orderNumber}</span>
                        <Badge variant="secondary" data-testid={`order-status-${order.id}`}>{STATUS_LABEL[order.status] ?? order.status}</Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {order.items[0]?.productName}
                        {order.items.length > 1 ? ` 외 ${order.items.length - 1}건` : ""}
                      </p>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="font-bold text-primary">{formatPrice(order.totalAmount)}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
