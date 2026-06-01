import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, CheckCircle, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AppLayout } from "@/components/layout/AppLayout";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/format";

interface OrderForm {
  name: string;
  phone: string;
  address: string;
  addressDetail: string;
  memo: string;
}

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [isOrdered, setIsOrdered] = useState(false);
  const [form, setForm] = useState<OrderForm>({ name: "", phone: "", address: "", addressDetail: "", memo: "" });
  const [errors, setErrors] = useState<Partial<OrderForm>>({});

  const validate = () => {
    const newErrors: Partial<OrderForm> = {};
    if (!form.name.trim()) newErrors.name = "이름을 입력해주세요";
    if (!form.phone.trim()) newErrors.phone = "연락처를 입력해주세요";
    else if (!/^[0-9-]{9,13}$/.test(form.phone.replace(/\s/g, ""))) newErrors.phone = "올바른 연락처를 입력해주세요";
    if (!form.address.trim()) newErrors.address = "주소를 입력해주세요";
    return newErrors;
  };

  const handleOrder = () => {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setIsOrdered(true);
    clearCart();
  };

  if (items.length === 0 && !isOrdered) {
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

  if (isOrdered) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-24 text-center max-w-md" data-testid="order-complete">
          <CheckCircle className="h-20 w-20 text-success mx-auto mb-6" />
          <h1 className="text-2xl font-bold mb-2">주문이 완료되었습니다</h1>
          <p className="text-muted-foreground mb-2">주문해 주셔서 감사합니다.</p>
          <p className="text-muted-foreground text-sm mb-8">주문 확인 후 빠르게 배송해 드리겠습니다.</p>
          <div className="flex flex-col gap-2">
            <Link href="/products">
              <Button className="w-full" data-testid="button-continue-shopping">계속 쇼핑하기</Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full" data-testid="button-go-home">홈으로</Button>
            </Link>
          </div>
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
                  <span>결제 금액</span>
                  <span className="text-primary">{formatPrice(totalPrice)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">배송비 포함 여부는 상품별 상이</p>

                <Button className="w-full mt-5" size="lg" onClick={handleOrder} data-testid="button-place-order">
                  주문 완료
                </Button>
                <p className="text-xs text-muted-foreground mt-2 text-center">주문 확인 후 배송이 시작됩니다</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
