import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/auth-context";
import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { formatKRW, formatPercent } from "@/utils/format";
import { getProductStatusVariant, productStatusLabel } from "@/utils/status";
import { Package, Plus } from "lucide-react";
import { useLocation } from "wouter";

export default function LinkerMyProductsPage() {
  const { currentUser } = useAuth();
  const [, setLocation] = useLocation();
  const { data: products = [] } = useListProducts(
    { registeredById: currentUser?.id ?? "" },
    { query: { enabled: !!currentUser, queryKey: getListProductsQueryKey({ registeredById: currentUser?.id ?? "" }) } },
  );

  return (
    <AppLayout title="내가 등록한 상품" requiredRole="linker">
      <div className="space-y-4">
        <div className="flex justify-end">
          <button data-testid="button-new-product" onClick={() => setLocation("/linker/products/new")} className="flex items-center gap-1.5 text-sm px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity">
            <Plus size={15} />상품 등록
          </button>
        </div>

        {products.length === 0 ? (
          <EmptyState icon={Package} title="등록한 상품 없음" description="아직 등록한 상품이 없습니다. 상품을 등록해 보세요." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {products.map(p => (
              <div key={p.id} data-testid={`card-product-${p.id}`} className="bg-card border border-card-border rounded-xl p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-foreground">{p.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{p.brandName ?? "브랜드 미지정"} · {p.category}</div>
                  </div>
                  <StatusBadge label={productStatusLabel[p.status]} variant={getProductStatusVariant(p.status)} />
                </div>
                {p.description && <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">판매가</div>
                    <div className="font-semibold text-foreground mt-0.5">{formatKRW(p.price)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">커미션율</div>
                    <div className="font-semibold text-emerald-600 mt-0.5">{formatPercent(p.commissionRate)}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">크리에이터</div>
                    <div className="font-semibold text-foreground mt-0.5 truncate">{p.creatorName ?? "미지정"}</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">정산 커미션 (브랜드/크리에이터)</div>
                    <div className="font-semibold text-foreground mt-0.5">{p.brandCommissionRate != null ? formatPercent(p.brandCommissionRate) : "-"} / {p.creatorCommissionRate != null ? formatPercent(p.creatorCommissionRate) : "-"}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
