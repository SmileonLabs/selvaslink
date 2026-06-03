import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import {
  useCreateProduct,
  useListBrands,
  getListProductsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

const CATEGORIES = ["뷰티", "건강기능식품", "육아", "운동/헬스", "패션", "반려동물", "식품", "라이프스타일", "기타"];

export default function CreatorProductNewPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();

  const { data: brands = [] } = useListBrands();

  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    commissionRate: "",
    description: "",
    targetCustomer: "",
    salesLink: "",
    caution: "",
    brandId: "",
  });
  const [sellingPoints, setSellingPoints] = useState<string[]>(["", "", ""]);

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));
  const setSP = (i: number, v: string) => setSellingPoints(sp => sp.map((x, idx) => idx === i ? v : x));

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: (data) => {
        void queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "상품 등록 완료", description: `'${data.name}' 상품이 등록되었습니다. 관리자 승인 후 판매 중으로 변경됩니다.` });
        setTimeout(() => setLocation("/creator/my-products"), 1200);
      },
      onError: () => {
        toast({ title: "등록 실패", description: "상품 등록에 실패했습니다. 다시 시도해 주세요.", variant: "destructive" });
      },
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.price || !form.commissionRate || !form.description) {
      toast({ title: "필수 항목 누락", description: "필수 항목을 모두 입력해 주세요.", variant: "destructive" });
      return;
    }
    if (!currentUser) return;

    const sp = sellingPoints.filter(s => s.trim());

    createProduct.mutate({
      data: {
        name: form.name,
        category: form.category,
        price: Number(form.price),
        commissionRate: Number(form.commissionRate),
        description: form.description,
        targetCustomer: form.targetCustomer || undefined,
        salesLink: form.salesLink || undefined,
        caution: form.caution || undefined,
        sellingPoints: sp.length ? sp : undefined,
        brandId: form.brandId || undefined,
      },
    });
  };

  return (
    <AppLayout title="상품 등록" requiredRole="creator">
      <form data-testid="form-new-product" onSubmit={submit} className="max-w-2xl space-y-6">
        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-sm text-foreground border-b border-border pb-3">기본 정보</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">상품명 <span className="text-destructive">*</span></label>
              <input data-testid="input-product-name" type="text" value={form.name} onChange={e => set("name", e.target.value)} placeholder="상품명을 입력하세요" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">카테고리 <span className="text-destructive">*</span></label>
              <select data-testid="select-category" value={form.category} onChange={e => set("category", e.target.value)} className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">카테고리 선택</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">판매가 (원) <span className="text-destructive">*</span></label>
              <input data-testid="input-price" type="number" min="0" value={form.price} onChange={e => set("price", e.target.value)} placeholder="예: 35000" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">커미션율 (%) <span className="text-destructive">*</span></label>
              <input data-testid="input-commission-rate" type="number" min="1" max="50" value={form.commissionRate} onChange={e => set("commissionRate", e.target.value)} placeholder="예: 12" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">상품 설명 <span className="text-destructive">*</span></label>
              <textarea data-testid="textarea-description" rows={3} value={form.description} onChange={e => set("description", e.target.value)} placeholder="상품의 특징과 장점을 간략히 설명하세요" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">타겟 고객</label>
              <input data-testid="input-target-customer" type="text" value={form.targetCustomer} onChange={e => set("targetCustomer", e.target.value)} placeholder="예: 20-30대 여성" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">판매 링크</label>
              <input data-testid="input-sales-link" type="url" value={form.salesLink} onChange={e => set("salesLink", e.target.value)} placeholder="https://..." className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">브랜드 파트너 (선택)</label>
              <select data-testid="select-brand" value={form.brandId} onChange={e => set("brandId", e.target.value)} className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">브랜드 선택 (선택)</option>
                {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-sm text-foreground border-b border-border pb-3">셀링 포인트</h2>
          <div className="space-y-2">
            {sellingPoints.map((sp, i) => (
              <input key={i} data-testid={`input-selling-point-${i}`} type="text" value={sp} onChange={e => setSP(i, e.target.value)} placeholder={`셀링 포인트 ${i + 1}`} className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
            ))}
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-6">
          <label className="block text-sm font-medium text-foreground mb-1.5">주의사항 / 부작용</label>
          <textarea data-testid="textarea-caution" rows={2} value={form.caution} onChange={e => set("caution", e.target.value)} placeholder="섭취 주의사항, 알레르기 정보 등" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => setLocation("/creator/my-products")} className="flex-1 sm:flex-none px-6 py-2.5 text-sm border border-border rounded-lg text-muted-foreground hover:bg-muted transition-colors">취소</button>
          <button
            data-testid="button-submit-product"
            type="submit"
            disabled={createProduct.isPending}
            className="flex-1 sm:flex-none px-6 py-2.5 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {createProduct.isPending && <Loader2 size={14} className="animate-spin" />}
            등록 신청
          </button>
        </div>
      </form>
    </AppLayout>
  );
}
