import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { mockProducts } from "@/data/mockProducts";
import { formatKRW, formatPercent, formatNumber } from "@/utils/format";
import { getProductStatusVariant, productStatusLabel } from "@/utils/status";
import { Search, Package, Plus, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function LinkerProductsPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const { toast } = useToast();

  const categories = Array.from(new Set(mockProducts.map(p => p.category)));
  const active = mockProducts.filter(p => p.status === "active");
  const filtered = active.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.brandName.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "all" || p.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const propose = (name: string) => toast({ title: "제안 완료", description: `'${name}' 상품이 크리에이터에게 제안되었습니다.` });

  return (
    <AppLayout title="상품 탐색" requiredRole="linker">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input data-testid="input-search-products" type="search" placeholder="상품명 또는 브랜드 검색" value={search} onChange={e => setSearch(e.target.value)} className="pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card w-56 focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <select data-testid="select-category-filter" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="text-sm border border-border rounded-lg px-3 py-2 bg-card focus:outline-none focus:ring-2 focus:ring-ring">
            <option value="all">전체 카테고리</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Package} title="상품 없음" description="조건에 맞는 상품이 없습니다." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(p => (
              <div key={p.id} data-testid={`card-product-${p.id}`} className="bg-card border border-card-border rounded-xl p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-foreground">{p.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{p.brandName} · {p.category}</div>
                  </div>
                  <StatusBadge label={productStatusLabel[p.status]} variant={getProductStatusVariant(p.status)} />
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>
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
                    <div className="text-muted-foreground">진행 딜</div>
                    <div className="font-semibold text-foreground mt-0.5">{p.activeDeals}건</div>
                  </div>
                  <div className="bg-muted rounded-lg p-2.5">
                    <div className="text-muted-foreground">누적 판매</div>
                    <div className="font-semibold text-foreground mt-0.5">{formatNumber(p.salesCount)}건</div>
                  </div>
                </div>
                <div className="pt-2 border-t border-border flex gap-2">
                  <button data-testid={`button-propose-${p.id}`} onClick={() => propose(p.name)} className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity">
                    <Plus size={13} />딜 제안
                  </button>
                  {p.salesLink && (
                    <a href={p.salesLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs px-3 py-2 bg-muted text-muted-foreground rounded-lg hover:bg-border transition-colors">
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
