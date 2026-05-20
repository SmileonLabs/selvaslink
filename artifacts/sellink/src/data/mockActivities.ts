export type ActivityType = "product_created" | "deal_proposed" | "deal_accepted" | "deal_rejected" | "sale_created" | "settlement_requested" | "settlement_paid";

export interface MockActivity {
  id: string;
  userId: string;
  type: ActivityType;
  message: string;
  createdAt: string;
}

export const mockActivities: MockActivity[] = [
  { id: "act-1", userId: "user-linker-1", type: "deal_proposed", message: "김민준님이 @글로우유니에게 '저분자 콜라겐 젤리'를 제안했습니다.", createdAt: "2023-10-22T09:00:00Z" },
  { id: "act-2", userId: "user-creator-1", type: "deal_accepted", message: "@맘스노트 크리에이터가 '유아용 무독성 세제' 제안을 수락했습니다.", createdAt: "2023-10-21T14:30:00Z" },
  { id: "act-3", userId: "user-brand-1", type: "product_created", message: "Glowfit에서 '프리미엄 샴푸'를 등록했습니다. 승인 대기 중입니다.", createdAt: "2023-10-21T10:00:00Z" },
  { id: "act-4", userId: "user-linker-1", type: "sale_created", message: "deal-1에서 새 판매가 발생했습니다. 매출 +₩32,000", createdAt: "2023-10-20T16:00:00Z" },
  { id: "act-5", userId: "user-linker-1", type: "settlement_requested", message: "김민준님이 ₩1,800,000 정산을 신청했습니다.", createdAt: "2023-10-01T10:00:00Z" },
  { id: "act-6", userId: "user-creator-2", type: "deal_rejected", message: "@그린이터 크리에이터가 '저분자 콜라겐 젤리' 제안을 거절했습니다.", createdAt: "2023-10-09T09:00:00Z" },
  { id: "act-7", userId: "user-brand-2", type: "product_created", message: "Mom&Care에서 '어린이 비타민'을 등록했습니다. 승인 대기 중입니다.", createdAt: "2023-10-25T11:00:00Z" },
  { id: "act-8", userId: "user-creator-1", type: "settlement_paid", message: "한소희님의 ₩2,800,000 정산이 완료되었습니다.", createdAt: "2023-09-12T15:00:00Z" },
  { id: "act-9", userId: "user-linker-2", type: "deal_proposed", message: "이서연님이 @펫러버99에게 '반려동물 영양 간식'을 제안했습니다.", createdAt: "2023-10-18T14:00:00Z" },
  { id: "act-10", userId: "user-creator-3", type: "deal_accepted", message: "@핏라이프짐 크리에이터가 '반려동물 영양 간식' 제안을 수락했습니다.", createdAt: "2023-10-19T10:00:00Z" },
  { id: "act-11", userId: "user-linker-1", type: "sale_created", message: "deal-3에서 새 판매가 발생했습니다. 매출 +₩56,000", createdAt: "2023-10-20T11:00:00Z" },
  { id: "act-12", userId: "user-brand-3", type: "product_created", message: "HomeFit에서 '캠핑용 미니 조명'을 등록했습니다.", createdAt: "2023-08-05T15:00:00Z" },
];
