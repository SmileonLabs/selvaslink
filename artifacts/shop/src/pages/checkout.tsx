import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Building2, Clock, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AppLayout } from "@/components/layout/AppLayout";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { createOrder } from "@workspace/api-client-react";
import type { Order } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { BANK_INFO } from "@/lib/bank";

interface OrderForm {
  name: string;
  phone: string;
  address: string;
  addressDetail: string;
  memo: string;
  depositorName: string;
}

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { isAuthenticated, isLoading: authLoading, currentUser } = useAuth();
  const [, setLocation] = useLocation();
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [form, setForm] = useState<OrderForm>({ name: "", phone: "", address: "", addressDetail: "", memo: "", depositorName: "" });
  const [errors, setErrors] = useState<Partial<OrderForm>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/login?redirect=/checkout");
    }
  }, [authLoading, isAuthenticated, setLocation]);

  useEffect(() => {
    if (currentUser && !form.name) {
      setForm(f => ({ ...f, name: currentUser.name, depositorName: f.depositorName || currentUser.name }));
    }
  }, [currentUser]);

  const validate = () => {
    const newErrors: Partial<OrderForm> = {};
    if (!form.name.trim()) newErrors.name = "이름을 입력해주세요";
    if (!form.phone.trim()) newErrors.phone = "연락처를 입력해주세요";
    else if (!/^[0-9-]{9,13}$/.test(form.phone.replace(/\s/g, ""))) newErrors.phone = "올바른 연락처를 입력해주세요";
    if (!form.address.trim()) newErrors.address = "주소를 입력해주세요";
    if (!form.depositorName.trim()) newErrors.depositorName = "입금자명을 입력해주세요";
    return newErrors;
  };

  const handleOrder = async () => {
    setSubmitError("");
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      const order = await createOrder({
        recipientName: form.name,
        phone: form.phone,
        address: form.address,
        addressDetail: form.addressDetail || undefined,
        memo: form.memo || undefined,
        depositorName: form.depositorName,
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
      });
      setCompletedOrder(order);
      clearCart();
    } catch {
      setSubmitError("주문 처리 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-24 text-center" data-testid="checkout-loading">
          <p className="text-muted-foreground">불러오는 중...</p>
        </div>
      </AppLayout>
    );
  }

  if (completedOrder) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-16 max-w-md" data-testid="order-complete">
          <div className="text-center mb-8">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Clock className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">주문이 접수되었습니다</h1>
            <p className="text-muted-foreground text-sm">아래 계좌로 입금해 주시면 관리자 확인 후 배송이 시작됩니다.</p>
            <p className="text-sm mt-3">
              주문번호 <span className="font-semibold text-foreground" data-testid="text-order-number">{completedOrder.orderNumber}</span>
            </p>
          </div>

          <Card className="border-primary/30 bg-primary/5" data-testid="section-deposit-guide">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" /> 입금 계좌 안내</CardTitle></CardHeader>
            <CardContent className="space-y-2.5 text-sm">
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
              <Separator className="my-1" />
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">입금자명</span>
                <span className="font-medium" data-testid="text-depositor">{completedOrder.depositorName}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">입금 금액</span>
                <span className="font-bold text-primary" data-testid="text-deposit-amount">{formatPrice(completedOrder.totalAmount)}</span>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2 mt-6">
            <Link href={`/orders/${completedOrder.id}`}>
              <Button className="w-full" data-testid="button-view-order">주문 상세 보기</Button>
            </Link>
            <Link href="/products">
              <Button variant="outline" className="w-full" data-testid="button-continue-shopping">계속 쇼핑하기</Button>
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (items.length === 0) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-24 text-center max-w-md" data-testid="empty-checkout">
          <Package className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2">장바구니가 비어있습니다</h2>
          <Link href="/products">
            <Button data-testid="button-go-products">상품 보러가기</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-3xl" data-testid="page-checkout">
        <Link href="/cart">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2 text-muted-foreground hover:text-foreground" data-testid="button-back-to-cart">
            <ArrowLeft className="mr-2 h-4 w-4" /> 장바구니
          </Button>
        </Link>

        <h1 className="text-2xl font-bold mb-8">주문 확인</h1>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Form */}
          <div className="md:col-span-3 space-y-6">
            <Card data-testid="section-delivery-info">
              <CardHeader><CardTitle className="text-base">배송 정보</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">이름 *</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setErrors(er => ({ ...er, name: "" })); }}
                    placeholder="홍길동"
                    className="mt-1"
                    data-testid="input-name"
                  />
                  {errors.name && <p className="text-destructive text-xs mt-1" data-testid="error-name">{errors.name}</p>}
                </div>
                <div>
                  <Label htmlFor="phone">연락처 *</Label>
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={e => { setForm(f => ({ ...f, phone: e.target.value })); setErrors(er => ({ ...er, phone: "" })); }}
                    placeholder="010-1234-5678"
                    className="mt-1"
                    data-testid="input-phone"
                  />
                  {errors.phone && <p className="text-destructive text-xs mt-1" data-testid="error-phone">{errors.phone}</p>}
                </div>
                <div>
                  <Label htmlFor="address">주소 *</Label>
                  <Input
                    id="address"
                    value={form.address}
                    onChange={e => { setForm(f => ({ ...f, address: e.target.value })); setErrors(er => ({ ...er, address: "" })); }}
                    placeholder="서울특별시 강남구 테헤란로 123"
                    className="mt-1"
                    data-testid="input-address"
                  />
                  {errors.address && <p className="text-destructive text-xs mt-1" data-testid="error-address">{errors.address}</p>}
                </div>
                <div>
                  <Label htmlFor="address-detail">상세 주소</Label>
                  <Input
                    id="address-detail"
                    value={form.addressDetail}
                    onChange={e => setForm(f => ({ ...f, addressDetail: e.target.value }))}
                    placeholder="101동 202호"
                    className="mt-1"
                    data-testid="input-address-detail"
                  />
                </div>
                <div>
                  <Label htmlFor="memo">배송 메모</Label>
                  <Input
                    id="memo"
                    value={form.memo}
                    onChange={e => setForm(f => ({ ...f, memo: e.target.value }))}
                    placeholder="부재 시 경비실에 맡겨주세요"
                    className="mt-1"
                    data-testid="input-memo"
                  />
                </div>
              </CardContent>
            </Card>

            <Card data-testid="section-payment-method">
              <CardHeader><CardTitle className="text-base">결제 수단</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
                  <Building2 className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-medium">무통장 입금</p>
                    <p className="text-xs text-muted-foreground mt-0.5">주문 후 안내 계좌로 입금하시면 관리자 확인 후 배송됩니다.</p>
                  </div>
                </div>

                <div className="rounded-lg border border-border p-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">은행</span>
                    <span className="font-medium">{BANK_INFO.bankName}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">계좌번호</span>
                    <span className="font-medium tabular-nums">{BANK_INFO.accountNumber}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">예금주</span>
                    <span className="font-medium">{BANK_INFO.accountHolder}</span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="depositor">입금자명 *</Label>
                  <Input
                    id="depositor"
                    value={form.depositorName}
                    onChange={e => { setForm(f => ({ ...f, depositorName: e.target.value })); setErrors(er => ({ ...er, depositorName: "" })); }}
                    placeholder="입금하실 분의 성함"
                    className="mt-1"
                    data-testid="input-depositor"
                  />
                  {errors.depositorName
                    ? <p className="text-destructive text-xs mt-1" data-testid="error-depositor">{errors.depositorName}</p>
                    : <p className="text-muted-foreground text-xs mt-1">입금자명이 다르면 확인이 지연될 수 있습니다.</p>}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="md:col-span-2">
            <Card className="sticky top-20" data-testid="order-summary">
              <CardHeader><CardTitle className="text-base">주문 상품</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3 mb-4">
                  {items.map(item => (
                    <div key={item.productId} className="flex justify-between gap-2 text-sm" data-testid={`order-item-${item.productId}`}>
                      <span className="text-muted-foreground line-clamp-1 flex-1">{item.name} × {item.quantity}</span>
                      <span className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between font-bold" data-testid="order-total">
                  <span>입금 금액</span>
                  <span className="text-primary">{formatPrice(totalPrice)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">배송비 포함 여부는 상품별 상이</p>

                {submitError && <p className="text-destructive text-xs mt-3" data-testid="error-submit">{submitError}</p>}

                <Button className="w-full mt-5" size="lg" onClick={handleOrder} disabled={isSubmitting} data-testid="button-place-order">
                  {isSubmitting ? "주문 접수 중..." : "주문하기"}
                </Button>
                <p className="text-xs text-muted-foreground mt-2 text-center">입금 확인 후 배송이 시작됩니다</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
