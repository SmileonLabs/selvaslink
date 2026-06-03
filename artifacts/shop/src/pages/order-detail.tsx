import { Link, useLocation, useParams } from "wouter";
import { useEffect } from "react";
import { ArrowLeft, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { formatPrice, formatDate } from "@/lib/format";
import { BANK_INFO } from "@/lib/bank";
import { Building2 } from "lucide-react";

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "입금 대기",
  paid: "결제 완료",
  preparing: "상품 준비중",
  shipping: "배송중",
  delivered: "배송 완료",
  cancelled: "취소됨",
};

export default function OrderDetailPage() {
  const params = useParams();
  const id = params.id ?? "";
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation(`/login?redirect=/orders/${id}`);
    }
  }, [authLoading, isAuthenticated, setLocation, id]);

  const { data: order, isLoading, isError } = useGetOrder(id, { query: { queryKey: getGetOrderQueryKey(id), enabled: isAuthenticated && !!id } });

  if (authLoading || !isAuthenticated) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-24 text-center">
          <p className="text-muted-foreground">불러오는 중...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-3xl" data-testid="page-order-detail">
        <Link href="/orders">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2 text-muted-foreground hover:text-foreground" data-testid="button-back-to-orders">
            <ArrowLeft className="mr-2 h-4 w-4" /> 주문 내역
          </Button>
        </Link>

        {isLoading ? (
          <p className="text-muted-foreground text-center py-16" data-testid="order-detail-loading">불러오는 중...</p>
        ) : isError || !order ? (
          <div className="text-center py-24" data-testid="order-detail-error">
            <Package className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">주문을 찾을 수 없습니다</h2>
            <Link href="/orders">
              <Button data-testid="button-go-orders">주문 내역으로</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold" data-testid="text-order-number">{order.orderNumber}</h1>
                <p className="text-sm text-muted-foreground mt-1">{formatDate(order.createdAt)}</p>
              </div>
              <Badge variant="secondary" className="text-sm" data-testid="text-order-status">{STATUS_LABEL[order.status] ?? order.status}</Badge>
            </div>

            {order.status === "pending_payment" && (
              <Card className="border-primary/30 bg-primary/5" data-testid="section-deposit-guide">
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" /> 입금 계좌 안내</CardTitle></CardHeader>
                <CardContent className="space-y-2.5 text-sm">
                  <p className="text-muted-foreground text-xs">아래 계좌로 입금해 주시면 관리자 확인 후 배송이 시작됩니다.</p>
                  <Separator className="my-1" />
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">은행</span>
                    <span className="font-medium" data-testid="text-bank-name">{BANK_INFO.bankName}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">계좌번호</span>
                    <span className="font-medium tabular-nums" data-testid="text-bank-account">{BANK_INFO.accountNumber}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">예금주</span>
                    <span className="font-medium" data-testid="text-bank-holder">{BANK_INFO.accountHolder}</span>
                  </div>
                  {order.depositorName && (
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">입금자명</span>
                      <span className="font-medium" data-testid="text-depositor">{order.depositorName}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">입금 금액</span>
                    <span className="font-bold text-primary" data-testid="text-deposit-amount">{formatPrice(order.totalAmount)}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card data-testid="section-order-items">
              <CardHeader><CardTitle className="text-base">주문 상품</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {order.items.map(item => (
                  <div key={item.id} className="flex gap-4 items-center" data-testid={`order-item-${item.id}`}>
                    <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden shrink-0">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="h-6 w-6 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      {item.brandName && <p className="text-xs text-muted-foreground">{item.brandName}</p>}
                      <p className="font-medium text-sm line-clamp-2">{item.productName}</p>
                      <p className="text-sm text-muted-foreground mt-1">{formatPrice(item.price)} × {item.quantity}</p>
                    </div>
                    <span className="font-medium text-sm shrink-0">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between font-bold" data-testid="text-order-total">
                  <span>결제 금액</span>
                  <span className="text-primary">{formatPrice(order.totalAmount)}</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="section-delivery-info">
              <CardHeader><CardTitle className="text-base">배송 정보</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex gap-3">
                  <span className="text-muted-foreground w-20 shrink-0">수령인</span>
                  <span data-testid="text-recipient">{order.recipientName}</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-muted-foreground w-20 shrink-0">연락처</span>
                  <span data-testid="text-phone">{order.phone}</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-muted-foreground w-20 shrink-0">주소</span>
                  <span data-testid="text-address">{order.address}{order.addressDetail ? ` ${order.addressDetail}` : ""}</span>
                </div>
                {order.memo && (
                  <div className="flex gap-3">
                    <span className="text-muted-foreground w-20 shrink-0">배송 메모</span>
                    <span data-testid="text-memo">{order.memo}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
