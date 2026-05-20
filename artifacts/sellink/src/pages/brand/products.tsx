import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/contexts/AuthContext";
import { mockProducts } from "@/data/mockProducts";
import { formatKRW, formatDate, formatPercent, formatNumber } from "@/utils/format";
import { getProductStatusVariant, productStatusLabel } from "@/utils/status";
import { Package, Plus } from "lucide-react";
import { Link } from "wouter";

export default function BrandProductsPage() {
  const { currentUser } = useAuth();
  const myProducts = mockProducts.filter(p => p.brandId === currentUser?.id);

  return (
    <AppLayout title="내 상품" requiredRole="brand">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Link href="/brand/products/new">
            <a data-testid="button-add-product" className="flex items-center gap-2 text-sm px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity">
              <Plus size={15} />상품 등록
            </a>
          </Link>
        </div>

        {myProducts.length === 0 ? (
          <EmptyState icon={Package} title="등록 상품 없음" description="첫 상품을 등록해 보세요." action={<Link href="/brand/products/new"><a className="text-sm px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium">상품 등록</a></Link>} />
        ) : (
          <div className="bg-card border border-card-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">상품명</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">카테고리</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">판매가</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">커미션율</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">판매수</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">매출</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">상태</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">등록일</th>
                </tr>
              </thead>
              <tbody>
                {myProducts.map(p => (
                  <tr key={p.id} data-testid={`row-product-${p.id}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatKRW(p.price)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-emerald-600 font-medium">{formatPercent(p.commissionRate)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatNumber(p.salesCount)}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatKRW(p.revenue)}</td>
                    <td className="px-4 py-3"><StatusBadge label={productStatusLabel[p.status]} variant={getProductStatusVariant(p.status)} /></td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
