export type CreatorPlatform = "instagram" | "youtube" | "tiktok" | "blog" | "other";

export interface MockCreator {
  id: string;
  userId: string;
  name: string;
  channelName: string;
  platform: CreatorPlatform;
  followers: number;
  category: string;
  linkerId: string | null;
  linkerName: string | null;
  totalCampaigns: number;
  totalRevenue: number;
  activeDeals: number;
  status: "active" | "pending" | "suspended";
}

export const mockCreators: MockCreator[] = [
  {
    id: "creator-1",
    userId: "user-creator-1",
    name: "한소희",
    channelName: "@글로우유니",
    platform: "instagram",
    followers: 85000,
    category: "뷰티",
    linkerId: "user-linker-1",
    linkerName: "김민준",
    totalCampaigns: 24,
    totalRevenue: 4800000,
    activeDeals: 3,
    status: "active",
  },
  {
    id: "creator-2",
    userId: "user-creator-2",
    name: "최유나",
    channelName: "@맘스노트",
    platform: "youtube",
    followers: 120000,
    category: "육아",
    linkerId: "user-linker-1",
    linkerName: "김민준",
    totalCampaigns: 18,
    totalRevenue: 3600000,
    activeDeals: 2,
    status: "active",
  },
  {
    id: "creator-3",
    userId: "user-creator-3",
    name: "강태양",
    channelName: "@핏라이프짐",
    platform: "youtube",
    followers: 200000,
    category: "운동/헬스",
    linkerId: "user-linker-1",
    linkerName: "김민준",
    totalCampaigns: 31,
    totalRevenue: 7500000,
    activeDeals: 4,
    status: "active",
  },
  {
    id: "creator-4",
    userId: "user-creator-4",
    name: "윤서진",
    channelName: "@펫러버99",
    platform: "tiktok",
    followers: 310000,
    category: "반려동물",
    linkerId: "user-linker-2",
    linkerName: "이서연",
    totalCampaigns: 12,
    totalRevenue: 2400000,
    activeDeals: 1,
    status: "active",
  },
  {
    id: "creator-5",
    userId: "user-creator-1",
    name: "정다은",
    channelName: "@데일리룩북",
    platform: "instagram",
    followers: 67000,
    category: "패션",
    linkerId: "user-linker-2",
    linkerName: "이서연",
    totalCampaigns: 9,
    totalRevenue: 1800000,
    activeDeals: 1,
    status: "active",
  },
  {
    id: "creator-6",
    userId: "user-creator-2",
    name: "신은지",
    channelName: "@그린이터",
    platform: "instagram",
    followers: 95000,
    category: "식품/건강",
    linkerId: "user-linker-1",
    linkerName: "김민준",
    totalCampaigns: 15,
    totalRevenue: 2800000,
    activeDeals: 2,
    status: "active",
  },
];
