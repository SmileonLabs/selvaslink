import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import {
  useListUsers,
  useUpdateUserStatus,
  getListUsersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatDate } from "@/utils/format";
import { getUserStatusVariant, userStatusLabel, roleLabel } from "@/utils/status";
import { Search, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users = [] } = useListUsers({
    role: roleFilter !== "all" ? roleFilter : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
  });

  const updateStatus = useUpdateUserStatus({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
      },
    },
  });

  const filtered = users.filter(u => {
    if (!search) return true;
    return u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
  });

  const handleApprove = (id: string, name: string) => {
    updateStatus.mutate({ id, data: { status: "active" } }, {
      onSuccess: () => toast({ title: "승인 완료", description: `${name}님의 계정이 활성화되었습니다.` }),
    });
  };

  const handleSuspend = (id: string, name: string) => {
    updateStatus.mutate({ id, data: { status: "suspended" } }, {
      onSuccess: () => toast({ title: "계정 정지", description: `${name}님의 계정이 정지되었습니다.`, variant: "destructive" }),
    });
  };

  return (
    <AppLayout title="회원 관리" requiredRole="admin">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              data-testid="input-search-users"
              type="search"
              placeholder="이름 또는 이메일 검색"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex gap-2">
            <select data-testid="select-role-filter" value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="flex-1 sm:flex-none text-sm border border-border rounded-lg px-3 py-2 bg-card focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="all">전체 역할</option>
              <option value="linker">링커</option>
              <option value="creator">크리에이터</option>
              <option value="brand">브랜드</option>
            </select>
            <select data-testid="select-status-filter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="flex-1 sm:flex-none text-sm border border-border rounded-lg px-3 py-2 bg-card focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="all">전체 상태</option>
              <option value="active">활성</option>
              <option value="pending">대기</option>
              <option value="suspended">정지</option>
            </select>
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <EmptyState icon={Users} title="검색 결과 없음" description="조건에 맞는 회원이 없습니다." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[520px]">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">이름</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">이메일</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">역할</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">상태</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">가입일</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">관리</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id} data-testid={`row-user-${u.id}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{u.name}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs hidden sm:table-cell">{u.email}</td>
                      <td className="px-4 py-3"><span className="text-xs text-muted-foreground whitespace-nowrap">{roleLabel[u.role]}</span></td>
                      <td className="px-4 py-3"><StatusBadge label={userStatusLabel[u.status]} variant={getUserStatusVariant(u.status)} /></td>
                      <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {u.status === "pending" && <button data-testid={`button-approve-user-${u.id}`} onClick={() => handleApprove(u.id, u.name)} disabled={updateStatus.isPending} className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 whitespace-nowrap disabled:opacity-60">승인</button>}
                          {u.status === "active" && u.role !== "admin" && <button data-testid={`button-suspend-user-${u.id}`} onClick={() => handleSuspend(u.id, u.name)} disabled={updateStatus.isPending} className="text-xs px-2.5 py-1 bg-destructive/10 text-destructive rounded-lg font-medium hover:bg-destructive/20 whitespace-nowrap disabled:opacity-60">정지</button>}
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
