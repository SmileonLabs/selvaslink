import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import {
  useListProducts,
  useUpdateProductStatus,
  getListProductsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatKRW, formatDate, formatPercent } from "@/utils/format";
import { getProductStatusVariant, productStatusLabel } from "@/utils/status";
import { Search, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const REGISTRANT_LABELS: Record<string, string> = {
  linker: "링커", brand: "브랜드", creator: "크리에이터", admin: "관리자",
};

function registrantLabel(role: string | null | undefined): string {
  if (!role) return "-";
  return REGISTRANT_LABELS[role] ?? role;
}

export default function AdminProductsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products = [] } = useListProducts({
    status: statusFilter !== "all" ? statusFilter : undefined,
    search: search || undefined,
  });

  const updateStatus = useUpdateProductStatus({
    mutation: {
      onSuccess: () => void queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() }),
    },
  });

  const approve = (id: string, name: string) => {
    updateStatus.mutate({ id, data: { status: "active" } }, {
      onSuccess: () => toast({ title: "승인 완료", description: `'${name}' 상품이 판매 중으로 변경되었습니다.` }),
    });
  };

  const reject = (id: string, name: string) => {
    updateStatus.mutate({ id, data: { status: "rejected" } }, {
      onSuccess: () => toast({ title: "반려", description: `'${name}' 상품이 반려되었습니다.`, variant: "destructive" }),
    });
  };

  const pause = (id: string, name: string) => {
    updateStatus.mutate({ id, data: { status: "paused" } }, {
      onSuccess: () => toast({ title: "일시중지", description: `'${name}' 상품이 일시중지되었습니다.` }),
    });
  };

  return (
    <AppLayout title="상품 관리" requiredRole="admin">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input data-testid="input-search-products" type="search" placeholder="상품명 또는 브랜드 검색" value={search} onChange={e => setSearch(e.target.value)} className="pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card w-56 focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <select data-testid="select-status-filter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-border rounded-lg px-3 py-2 bg-card focus:outline-none focus:ring-2 focus:ring-ring">
            <option value="all">전체 상태</option>
            <option value="pending">승인대기</option>
            <option value="active">판매중</option>
            <option value="paused">일시중지</option>
            <option value="rejected">반려</option>
          </select>
        </div>

        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {products.length === 0 ? (
            <EmptyState icon={Package} title="상품 없음" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">상품명</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">브랜드</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">등록자</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">카테고리</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">판매가</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">커미션율</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">상태</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">등록일</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">관리</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} data-testid={`row-product-${p.id}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.brandName ?? "미지정"}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{registrantLabel(p.registeredByRole)}{p.creatorName ? ` · ${p.creatorName}` : ""}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{p.category}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatKRW(p.price)}</td>
                      <td className="px-4 py-3 text-right tabular-nums hidden sm:table-cell">{formatPercent(p.commissionRate)}</td>
                      <td className="px-4 py-3"><StatusBadge label={productStatusLabel[p.status]} variant={getProductStatusVariant(p.status)} /></td>
                      <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{formatDate(p.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {p.status === "pending" && <>
                            <button data-testid={`button-approve-${p.id}`} onClick={() => approve(p.id, p.name)} disabled={updateStatus.isPending} className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg hover:opacity-90 disabled:opacity-60">승인</button>
                            <button data-testid={`button-reject-${p.id}`} onClick={() => reject(p.id, p.name)} disabled={updateStatus.isPending} className="text-xs px-2.5 py-1 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 disabled:opacity-60">반려</button>
                          </>}
                          {p.status === "active" && <button data-testid={`button-pause-${p.id}`} onClick={() => pause(p.id, p.name)} disabled={updateStatus.isPending} className="text-xs px-2.5 py-1 bg-muted text-muted-foreground rounded-lg hover:bg-border disabled:opacity-60">일시중지</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
