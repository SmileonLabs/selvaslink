export const productStatusLabel: Record<string, string> = {
  draft: "임시저장",
  pending: "승인대기",
  active: "판매중",
  paused: "일시중지",
  rejected: "반려",
};

export const dealStatusLabel: Record<string, string> = {
  proposed: "제안됨",
  accepted: "수락됨",
  rejected: "거절됨",
  in_progress: "진행중",
  completed: "완료",
  cancelled: "취소됨",
};

export const settlementStatusLabel: Record<string, string> = {
  pending: "대기중",
  approved: "승인됨",
  paid: "지급완료",
  rejected: "반려",
};

export const userStatusLabel: Record<string, string> = {
  active: "활성",
  pending: "승인대기",
  suspended: "정지",
};

export const orderStatusLabel: Record<string, string> = {
  pending_payment: "입금 대기",
  paid: "결제 완료",
  preparing: "상품 준비중",
  shipping: "배송중",
  delivered: "배송 완료",
  cancelled: "취소됨",
};

export const roleLabel: Record<string, string> = {
  admin: "최고 관리자",
  linker: "링커",
  creator: "크리에이터",
  brand: "브랜드 파트너",
};

export const platformLabel: Record<string, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  blog: "Blog",
  other: "기타",
};

type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info";

export function getProductStatusVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    draft: "outline",
    pending: "warning",
    active: "success",
    paused: "secondary",
    rejected: "destructive",
  };
  return map[status] ?? "outline";
}

export function getDealStatusVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    proposed: "info",
    accepted: "secondary",
    rejected: "destructive",
    in_progress: "success",
    completed: "outline",
    cancelled: "outline",
  };
  return map[status] ?? "outline";
}

export function getSettlementStatusVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    pending: "warning",
    approved: "info",
    paid: "success",
    rejected: "destructive",
  };
  return map[status] ?? "outline";
}

export function getUserStatusVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    active: "success",
    pending: "warning",
    suspended: "destructive",
  };
  return map[status] ?? "outline";
}

export function getOrderStatusVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    pending_payment: "warning",
    paid: "info",
    preparing: "secondary",
    shipping: "info",
    delivered: "success",
    cancelled: "destructive",
  };
  return map[status] ?? "outline";
}
