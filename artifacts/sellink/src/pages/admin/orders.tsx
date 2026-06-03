import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import {
  useListAdminOrders,
  useConfirmOrderPayment,
  useCancelOrder,
  getListAdminOrdersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatKRW, formatDate } from "@/utils/format";
import { getOrderStatusVariant, orderStatusLabel } from "@/utils/status";
import { ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: orders = [] } = useListAdminOrders(
    { status: statusFilter !== "all" ? statusFilter : undefined },
    { query: { queryKey: getListAdminOrdersQueryKey({ status: statusFilter !== "all" ? statusFilter : undefined }) } },
  );

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ["listAdminOrders"] });

  const confirmPayment = useConfirmOrderPayment({ mutation: { onSuccess: invalidate } });
  const cancelOrder = useCancelOrder({ mutation: { onSuccess: invalidate } });
  const isMutating = confirmPayment.isPending || cancelOrder.isPending;

  const handleConfirm = (id: string, orderNumber: string) => {
    confirmPayment.mutate({ id }, {
      onSuccess: () => toast({ title: "입금 확인 완료", description: `${orderNumber} 주문의 입금이 확인되었습니다.` }),
      onError: () => toast({ title: "처리 실패", description: "입금 확인 중 오류가 발생했습니다.", variant: "destructive" }),
    });
  };

  const handleCancel = (id: string, orderNumber: string) => {
    cancelOrder.mutate({ id }, {
      onSuccess: () => toast({ title: "주문 취소", description: `${orderNumber} 주문이 취소되었습니다.`, variant: "destructive" }),
      onError: () => toast({ title: "처리 실패", description: "주문 취소 중 오류가 발생했습니다.", variant: "destructive" }),
    });
  };

  return (
    <AppLayout title="주문 관리" requiredRole="admin">
      <div className="space-y-4">
        <div className="flex justify-end">
          <select data-testid="select-status-filter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-border rounded-lg px-3 py-2 bg-card focus:outline-none focus:ring-2 focus:ring-ring">
            <option value="all">전체</option>
            <option value="pending_payment">입금 대기</option>
            <option value="paid">결제 완료</option>
            <option value="preparing">상품 준비중</option>
            <option value="shipping">배송중</option>
            <option value="delivered">배송 완료</option>
            <option value="cancelled">취소됨</option>
          </select>
        </div>
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {orders.length === 0 ? (
            <EmptyState icon={ShoppingCart} title="주문 없음" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[820px]">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">주문번호</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">주문자</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">입금자명</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">결제 금액</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">상태</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">주문일</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">관리</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id} data-testid={`row-order-${o.id}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground tabular-nums">{o.orderNumber}</td>
                      <td className="px-4 py-3 text-muted-foreground">{o.userName ?? o.recipientName}</td>
                      <td className="px-4 py-3 text-foreground">{o.depositorName ?? "—"}</td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatKRW(o.totalAmount)}</td>
                      <td className="px-4 py-3"><StatusBadge label={orderStatusLabel[o.status] ?? o.status} variant={getOrderStatusVariant(o.status)} /></td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(o.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {o.status === "pending_payment" && <>
                            <button data-testid={`button-confirm-${o.id}`} onClick={() => handleConfirm(o.id, o.orderNumber)} disabled={isMutating} className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg hover:opacity-90 disabled:opacity-60">입금 확인</button>
                            <button data-testid={`button-cancel-${o.id}`} onClick={() => handleCancel(o.id, o.orderNumber)} disabled={isMutating} className="text-xs px-2.5 py-1 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 disabled:opacity-60">취소</button>
                          </>}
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
