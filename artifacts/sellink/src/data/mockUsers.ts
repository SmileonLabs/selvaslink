export type UserRole = "admin" | "linker" | "creator" | "brand";
export type UserStatus = "active" | "pending" | "suspended";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export const mockUsers: MockUser[] = [
  { id: "user-admin", name: "Sellink Admin", email: "admin@sellink.io", role: "admin", status: "active", createdAt: "2023-01-01T00:00:00Z" },
  { id: "user-linker-1", name: "김민준", email: "linker@sellink.io", role: "linker", status: "active", createdAt: "2023-02-15T00:00:00Z" },
  { id: "user-linker-2", name: "이서연", email: "linker2@sellink.io", role: "linker", status: "active", createdAt: "2023-03-10T00:00:00Z" },
  { id: "user-linker-3", name: "박지훈", email: "linker3@sellink.io", role: "linker", status: "pending", createdAt: "2023-09-20T00:00:00Z" },
  { id: "user-creator-1", name: "한소희", email: "creator@sellink.io", role: "creator", status: "active", createdAt: "2023-03-10T00:00:00Z" },
  { id: "user-creator-2", name: "최유나", email: "creator2@sellink.io", role: "creator", status: "active", createdAt: "2023-04-05T00:00:00Z" },
  { id: "user-creator-3", name: "강태양", email: "creator3@sellink.io", role: "creator", status: "active", createdAt: "2023-04-20T00:00:00Z" },
  { id: "user-creator-4", name: "윤서진", email: "creator4@sellink.io", role: "creator", status: "pending", createdAt: "2023-10-01T00:00:00Z" },
  { id: "user-brand-1", name: "Glowfit", email: "brand@sellink.io", role: "brand", status: "active", createdAt: "2023-04-20T00:00:00Z" },
  { id: "user-brand-2", name: "Mom&Care", email: "brand2@sellink.io", role: "brand", status: "active", createdAt: "2023-05-12T00:00:00Z" },
  { id: "user-brand-3", name: "HomeFit", email: "brand3@sellink.io", role: "brand", status: "active", createdAt: "2023-06-01T00:00:00Z" },
  { id: "user-brand-4", name: "PetDaily", email: "brand4@sellink.io", role: "brand", status: "pending", createdAt: "2023-10-15T00:00:00Z" },
];

export const MOCK_LOGIN_USERS = {
  admin: mockUsers[0],
  linker: mockUsers[1],
  creator: mockUsers[4],
  brand: mockUsers[8],
};
