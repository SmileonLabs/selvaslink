export type SettlementStatus = "pending" | "approved" | "paid" | "rejected";

export interface MockSettlement {
  id: string;
  userId: string;
  userName: string;
  role: "linker" | "creator" | "brand";
  amount: number;
  status: SettlementStatus;
  requestedAt: string;
  paidAt: string | null;
  memo: string | null;
}

export const mockSettlements: MockSettlement[] = [
  { id: "set-1", userId: "user-linker-1", userName: "김민준", role: "linker", amount: 1500000, status: "paid", requestedAt: "2023-09-01T00:00:00Z", paidAt: "2023-09-10T00:00:00Z", memo: "8월 정산분" },
  { id: "set-2", userId: "user-creator-1", userName: "한소희", role: "creator", amount: 2800000, status: "paid", requestedAt: "2023-09-05T00:00:00Z", paidAt: "2023-09-12T00:00:00Z", memo: "8월 정산분" },
  { id: "set-3", userId: "user-linker-1", userName: "김민준", role: "linker", amount: 1800000, status: "approved", requestedAt: "2023-10-01T00:00:00Z", paidAt: null, memo: "9월 정산분" },
  { id: "set-4", userId: "user-creator-1", userName: "한소희", role: "creator", amount: 3200000, status: "pending", requestedAt: "2023-10-03T00:00:00Z", paidAt: null, memo: "9월 정산 요청" },
  { id: "set-5", userId: "user-linker-2", userName: "이서연", role: "linker", amount: 950000, status: "pending", requestedAt: "2023-10-05T00:00:00Z", paidAt: null, memo: null },
  { id: "set-6", userId: "user-creator-2", userName: "최유나", role: "creator", amount: 1600000, status: "paid", requestedAt: "2023-09-08T00:00:00Z", paidAt: "2023-09-15T00:00:00Z", memo: "8월 정산분" },
  { id: "set-7", userId: "user-brand-1", userName: "Glowfit", role: "brand", amount: 5400000, status: "paid", requestedAt: "2023-09-10T00:00:00Z", paidAt: "2023-09-18T00:00:00Z", memo: "8월 커미션 정산" },
  { id: "set-8", userId: "user-brand-2", userName: "Mom&Care", role: "brand", amount: 3200000, status: "approved", requestedAt: "2023-10-02T00:00:00Z", paidAt: null, memo: "9월 커미션" },
  { id: "set-9", userId: "user-creator-3", userName: "강태양", role: "creator", amount: 4100000, status: "pending", requestedAt: "2023-10-07T00:00:00Z", paidAt: null, memo: null },
  { id: "set-10", userId: "user-linker-1", userName: "김민준", role: "linker", amount: 2200000, status: "rejected", requestedAt: "2023-08-01T00:00:00Z", paidAt: null, memo: "계좌 정보 오류로 반려" },
];
