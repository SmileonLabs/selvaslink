import { sql } from "drizzle-orm";
import { db } from "./index";
import {
  usersTable,
  creatorsTable,
  productsTable,
  dealsTable,
  settlementsTable,
  activitiesTable,
  ordersTable,
  reviewsTable,
} from "./schema";

type SeedTx = Parameters<Parameters<(typeof db)["transaction"]>[0]>[0];

const SEED_LOCK_KEY = 918273645;

const SEED_PRODUCT_NAMES = [
  "글로우핏 콜라겐 젤리",
  "맘케어 유아 영양제 세트",
  "홈핏 접이식 요가매트",
  "홈핏 저항 밴드 세트",
  "글로우핏 다이어트 티",
  "맘케어 순면 포대기",
  "홈핏 스마트 줄넘기",
  "데일리모드 오버핏 후드 스웨트셔츠",
  "데일리모드 크루넥 니트 스웨터",
  "데일리모드 와이드핏 데님 팬츠",
  "데일리모드 오버사이즈 린넨 셔츠",
  "데일리모드 클래식 트렌치 코트",
  "데코하우스 라탄 우드 무드등",
  "데코하우스 세라믹 플라워 베이스",
  "데코하우스 코튼 니트 쿠션 커버",
  "데코하우스 우드 리드 디퓨저",
  "데코하우스 미니멀 우드 벽시계",
];

const SEED_REVIEW_TARGETS: { name: string; category: string }[] = [
  { name: "글로우핏 콜라겐 젤리", category: "식품/건강" },
  { name: "맘케어 유아 영양제 세트", category: "육아" },
  { name: "홈핏 접이식 요가매트", category: "운동/헬스" },
  { name: "홈핏 저항 밴드 세트", category: "운동/헬스" },
  { name: "글로우핏 다이어트 티", category: "식품/건강" },
  { name: "맘케어 순면 포대기", category: "육아" },
  { name: "홈핏 스마트 줄넘기", category: "운동/헬스" },
  { name: "데일리모드 오버핏 후드 스웨트셔츠", category: "의류" },
  { name: "데일리모드 크루넥 니트 스웨터", category: "의류" },
  { name: "데일리모드 와이드핏 데님 팬츠", category: "의류" },
  { name: "데일리모드 오버사이즈 린넨 셔츠", category: "의류" },
  { name: "데일리모드 클래식 트렌치 코트", category: "의류" },
  { name: "데코하우스 라탄 우드 무드등", category: "인테리어" },
  { name: "데코하우스 세라믹 플라워 베이스", category: "인테리어" },
  { name: "데코하우스 코튼 니트 쿠션 커버", category: "인테리어" },
  { name: "데코하우스 우드 리드 디퓨저", category: "인테리어" },
  { name: "데코하우스 미니멀 우드 벽시계", category: "인테리어" },
];

const REVIEW_AUTHOR_NAMES = [
  "김소연", "이준호", "박서윤", "최민재", "정하은", "강도윤", "윤지우", "임서연",
  "한지민", "오세훈", "신유나", "송민석", "황예린", "조은우", "배수아", "문지호",
  "양하린", "허준서", "남소율", "권태윤", "백서현", "안도현", "유채원", "홍시우",
  "전예나", "고건우", "심다은", "노주원", "하윤서", "구민찬", "성아린", "차은호",
  "표지안", "석하람", "명주하", "위서준", "국세아", "제이든", "탁윤호", "피현서",
];

const GENERIC_REVIEW_POOL: { rating: number; comment: string }[] = [
  { rating: 5, comment: "배송도 빠르고 포장도 꼼꼼했어요. 제품 상태 아주 좋습니다." },
  { rating: 5, comment: "기대 이상이에요. 주변에도 추천했습니다." },
  { rating: 5, comment: "사진이랑 똑같아요. 믿고 구매하셔도 됩니다." },
  { rating: 5, comment: "선물용으로 샀는데 받으신 분이 정말 좋아하셨어요." },
  { rating: 5, comment: "재구매입니다. 처음 써보고 만족해서 또 샀어요." },
  { rating: 5, comment: "품질 대비 가격이 정말 착해요. 강력 추천합니다." },
  { rating: 5, comment: "고민 많이 했는데 사길 잘했어요. 대만족입니다." },
  { rating: 5, comment: "마감이 깔끔하고 디테일이 좋아요. 오래 쓸 것 같습니다." },
  { rating: 5, comment: "세 번째 구매예요. 늘 한결같은 품질이라 믿고 삽니다." },
  { rating: 5, comment: "리뷰 보고 샀는데 후기가 괜히 좋은 게 아니었네요." },
  { rating: 4, comment: "전반적으로 만족합니다. 배송이 하루 늦은 것만 빼면 좋아요." },
  { rating: 4, comment: "가성비 좋아요. 이 가격에 이 정도면 충분합니다." },
  { rating: 4, comment: "품질은 좋은데 포장이 조금 아쉬웠어요. 제품 자체는 만족합니다." },
  { rating: 4, comment: "실물이 사진보다 조금 다르긴 한데 전체적으로 만족스러워요." },
  { rating: 4, comment: "무난하게 잘 쓰고 있어요. 재구매 의사 있습니다." },
  { rating: 4, comment: "생각보다 괜찮네요. 지인 추천으로 샀는데 만족합니다." },
  { rating: 4, comment: "배송이 빨라서 좋았어요. 품질도 준수합니다." },
  { rating: 4, comment: "딱 설명대로예요. 과장 없이 정직한 제품입니다." },
  { rating: 3, comment: "쓸만해요. 특별히 좋지도 나쁘지도 않은 평범한 제품입니다." },
  { rating: 3, comment: "가격 생각하면 나쁘지 않아요. 큰 기대는 안 하는 게 좋아요." },
  { rating: 3, comment: "보통이에요. 급하게 필요해서 샀는데 그럭저럭 만족합니다." },
];

const CATEGORY_REVIEW_POOL: Record<string, { rating: number; comment: string }[]> = {
  "식품/건강": [
    { rating: 5, comment: "맛이 깔끔하고 먹기 편해요. 꾸준히 챙겨 먹고 있습니다." },
    { rating: 5, comment: "매일 챙겨 먹기 부담 없어서 좋아요. 효과도 조금씩 느껴집니다." },
    { rating: 5, comment: "가족들이랑 같이 먹으려고 추가 주문했어요." },
    { rating: 4, comment: "맛은 좋은데 양이 조금 아쉬워요. 그래도 재구매 예정입니다." },
    { rating: 4, comment: "휴대하기 편해서 회사에서도 챙겨 먹기 좋아요." },
    { rating: 5, comment: "유통기한도 넉넉하고 포장 상태 완벽했습니다." },
    { rating: 4, comment: "향이 은은하고 부담스럽지 않아요. 매일 먹기 좋습니다." },
    { rating: 3, comment: "맛은 무난한데 아직 효과는 잘 모르겠어요. 꾸준히 먹어보려고요." },
    { rating: 5, comment: "부모님 드리려고 샀는데 맛있다고 하셔서 또 주문했어요." },
  ],
  "육아": [
    { rating: 5, comment: "아이가 잘 받아들여서 다행이에요. 엄마들 사이에서 입소문 난 이유가 있네요." },
    { rating: 5, comment: "아기한테 쓰는 거라 꼼꼼히 알아보고 샀는데 믿을 만해요." },
    { rating: 5, comment: "둘째 때도 쓰려고 하나 더 구매했습니다." },
    { rating: 4, comment: "아이가 좋아해요. 가격이 조금만 더 저렴하면 좋겠어요." },
    { rating: 5, comment: "선물 받고 너무 좋아서 저도 하나 더 샀어요. 육아 필수템입니다." },
    { rating: 4, comment: "품질이 안심되는 제품이에요. 조리원 동기들한테도 추천했어요." },
    { rating: 5, comment: "아기 피부에 자극 없이 잘 쓰고 있어요. 순한 제품 찾으신다면 추천해요." },
    { rating: 3, comment: "무난해요. 아이마다 다를 수 있으니 참고하세요." },
    { rating: 5, comment: "출산 선물로 최고예요. 실용적이라 받는 분마다 좋아하세요." },
  ],
  "운동/헬스": [
    { rating: 5, comment: "홈트 시작하면서 샀는데 운동할 맛 나요. 매일 쓰고 있습니다." },
    { rating: 5, comment: "내구성이 좋아서 험하게 써도 끄떡없어요." },
    { rating: 4, comment: "초보자가 쓰기 딱 좋아요. 설명서도 친절합니다." },
    { rating: 5, comment: "운동 자극이 확실히 달라요. 진작 살 걸 그랬습니다." },
    { rating: 4, comment: "부피가 크지 않아서 원룸에서도 부담 없이 쓸 수 있어요." },
    { rating: 5, comment: "헬스장 안 가고 집에서 운동하기 딱이에요. 강추합니다." },
    { rating: 4, comment: "마감이 튼튼하고 그립감이 좋아요. 운동할 때 안정적입니다." },
    { rating: 3, comment: "무난한 제품이에요. 고급 장비 기대하시면 아쉬울 수 있어요." },
    { rating: 5, comment: "매일 30분씩 쓰고 있는데 운동 습관 만드는 데 큰 도움이 됐어요." },
  ],
  "의류": [
    { rating: 5, comment: "핏이 정말 예뻐요. 색깔도 화면과 거의 똑같습니다." },
    { rating: 5, comment: "원단이 탄탄하고 마감이 깔끔해요. 이 가격에 이 퀄리티 놀랍습니다." },
    { rating: 4, comment: "사이즈 정사이즈예요. 평소 입는 사이즈로 주문하시면 됩니다." },
    { rating: 5, comment: "매일 손이 가는 옷이에요. 색상별로 하나씩 더 사고 싶어요." },
    { rating: 4, comment: "세탁 후에도 형태가 잘 유지돼요. 관리하기 편한 옷입니다." },
    { rating: 5, comment: "데일리로 입기 딱 좋아요. 어디에나 잘 어울립니다." },
    { rating: 4, comment: "촉감이 부드럽고 착용감이 편해요. 하루 종일 입어도 불편함이 없어요." },
    { rating: 3, comment: "디자인은 마음에 드는데 원단이 생각보다 얇아요." },
    { rating: 5, comment: "친구가 어디서 샀냐고 물어봐서 링크 공유했어요. 만족스러운 쇼핑!" },
  ],
  "인테리어": [
    { rating: 5, comment: "집 분위기가 확 달라졌어요. 손님들이 다 어디서 샀냐고 물어봐요." },
    { rating: 5, comment: "사진보다 실물이 더 예뻐요. 배치하자마자 만족했습니다." },
    { rating: 4, comment: "퀄리티 대비 가격이 합리적이에요. 인테리어 소품으로 추천합니다." },
    { rating: 5, comment: "선물용으로도 좋을 것 같아요. 포장도 고급스럽습니다." },
    { rating: 4, comment: "어떤 인테리어에도 잘 어울리는 무난하고 예쁜 디자인이에요." },
    { rating: 5, comment: "집들이 선물로 샀다가 저도 하나 더 주문했어요." },
    { rating: 4, comment: "마감이 깔끔하고 조립도 간단했어요. 설명서대로 하면 금방입니다." },
    { rating: 3, comment: "예쁘긴 한데 크기가 생각보다 작아요. 사이즈 확인하고 구매하세요." },
    { rating: 5, comment: "자취방 분위기 내기에 최고예요. 가성비 인테리어템입니다." },
  ],
};

// Deterministic PRNG (mulberry32) so every boot generates the exact same
// review set — this is what keeps the backfill idempotent and dev/prod data
// identical without storing hundreds of literals.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface SeedReviewRow {
  productName: string;
  customerEmail: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const SEED_CUSTOMER_EMAILS = [
  "customer@sellink.io",
  "customer2@sellink.io",
  "customer3@sellink.io",
];

// Fixed anchor date: review timestamps must be stable across boots, or the
// NOT EXISTS backfill guard would see "new" rows every restart.
const REVIEW_DATE_ANCHOR_MS = Date.UTC(2026, 6, 1);
const REVIEW_DATE_RANGE_DAYS = 180;

export function generateSeedReviews(): SeedReviewRow[] {
  const rows: SeedReviewRow[] = [];
  for (const target of SEED_REVIEW_TARGETS) {
    const rand = mulberry32(hashString(target.name));
    const count = 10 + Math.floor(rand() * 21); // 10..30
    const pool = [
      ...(CATEGORY_REVIEW_POOL[target.category] ?? []),
      ...GENERIC_REVIEW_POOL,
    ];
    // Sample comments and author names without replacement so every
    // (product, author, comment) row is unique.
    const poolIdx = pool.map((_, i) => i);
    const nameIdx = REVIEW_AUTHOR_NAMES.map((_, i) => i);
    for (let n = 0; n < count && poolIdx.length > 0 && nameIdx.length > 0; n++) {
      const pi = poolIdx.splice(Math.floor(rand() * poolIdx.length), 1)[0]!;
      const ni = nameIdx.splice(Math.floor(rand() * nameIdx.length), 1)[0]!;
      const entry = pool[pi]!;
      const dayOffset = Math.floor(rand() * REVIEW_DATE_RANGE_DAYS);
      const secondOffset = Math.floor(rand() * 86400);
      const createdAt = new Date(
        REVIEW_DATE_ANCHOR_MS - dayOffset * 86400000 + secondOffset * 1000,
      ).toISOString();
      rows.push({
        productName: target.name,
        customerEmail:
          SEED_CUSTOMER_EMAILS[n % SEED_CUSTOMER_EMAILS.length]!,
        authorName: REVIEW_AUTHOR_NAMES[ni]!,
        rating: entry.rating,
        comment: entry.comment,
        createdAt,
      });
    }
  }
  return rows;
}

const SEED_CREATOR_NAMES = [
  "김아린 ARINKIM",
  "연두네 greeny",
  "다솔맘 홈트레이닝",
  "토르로그 Thorlog",
  "패션마케터 가영",
  "샐럽요리 selfloveyori",
];

export interface SeedCounts {
  users: number;
  creators: number;
  products: number;
  deals: number;
}

type SeedMode = "full" | "additive";

async function insertUsersForMode(
  tx: SeedTx,
  values: (typeof usersTable.$inferInsert)[],
  mode: SeedMode,
): Promise<(typeof usersTable.$inferSelect)[]> {
  if (mode === "additive") {
    const existing = await tx.select({ email: usersTable.email }).from(usersTable);
    const have = new Set(existing.map((u) => u.email));
    const missing = values.filter((v) => !have.has(v.email));
    if (missing.length > 0) {
      await tx.insert(usersTable).values(missing);
    }
    return tx.select().from(usersTable);
  }
  return tx.insert(usersTable).values(values).returning();
}

async function insertCreatorsForMode(
  tx: SeedTx,
  values: (typeof creatorsTable.$inferInsert)[],
  mode: SeedMode,
): Promise<(typeof creatorsTable.$inferSelect)[]> {
  if (mode === "additive") {
    const existing = await tx
      .select({ name: creatorsTable.channelName })
      .from(creatorsTable);
    const have = new Set(existing.map((c) => c.name));
    const missing = values.filter((v) => !have.has(v.channelName));
    if (missing.length > 0) {
      await tx.insert(creatorsTable).values(missing);
    }
    return tx.select().from(creatorsTable);
  }
  return tx.insert(creatorsTable).values(values).returning();
}

async function insertProductsForMode(
  tx: SeedTx,
  values: (typeof productsTable.$inferInsert)[],
  mode: SeedMode,
): Promise<(typeof productsTable.$inferSelect)[]> {
  if (mode === "additive") {
    const existing = await tx
      .select({ name: productsTable.name })
      .from(productsTable);
    const have = new Set(existing.map((p) => p.name));
    const missing = values.filter((v) => !have.has(v.name));
    if (missing.length > 0) {
      await tx.insert(productsTable).values(missing);
    }
    return tx.select().from(productsTable);
  }
  return tx.insert(productsTable).values(values).returning();
}

export async function runSeedInserts(
  tx: SeedTx,
  passwordHash: string,
  mode: SeedMode = "full",
): Promise<SeedCounts> {
  const userValues: (typeof usersTable.$inferInsert)[] = [
      { name: "Sellink Admin", email: "admin@sellink.io", passwordHash, role: "admin", status: "active" },
      { name: "김민준", email: "linker@sellink.io", passwordHash, role: "linker", status: "active" },
      { name: "이서연", email: "linker2@sellink.io", passwordHash, role: "linker", status: "active" },
      { name: "박지훈", email: "linker3@sellink.io", passwordHash, role: "linker", status: "pending" },
      { name: "한소희", email: "creator@sellink.io", passwordHash, role: "creator", status: "active" },
      { name: "최유나", email: "creator2@sellink.io", passwordHash, role: "creator", status: "active" },
      { name: "강태양", email: "creator3@sellink.io", passwordHash, role: "creator", status: "active" },
      { name: "윤서진", email: "creator4@sellink.io", passwordHash, role: "creator", status: "pending" },
      { name: "Glowfit", email: "brand@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "Mom&Care", email: "brand2@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "HomeFit", email: "brand3@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "PetDaily", email: "brand4@sellink.io", passwordHash, role: "brand", status: "pending" },
      { name: "DailyMode", email: "brand5@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "Decohaus", email: "brand6@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "김소연", email: "customer@sellink.io", passwordHash, role: "customer", status: "active" },
      { name: "이준호", email: "customer2@sellink.io", passwordHash, role: "customer", status: "active" },
      { name: "박서윤", email: "customer3@sellink.io", passwordHash, role: "customer", status: "active" },
  ];
  const users = await insertUsersForMode(tx, userValues, mode);

  const byEmail = (email: string) => users.find((u) => u.email === email)!;
  const admin = byEmail("admin@sellink.io");
  const linker1 = byEmail("linker@sellink.io");
  const linker2 = byEmail("linker2@sellink.io");
  const creator1 = byEmail("creator@sellink.io");
  const creator2 = byEmail("creator2@sellink.io");
  const creator3 = byEmail("creator3@sellink.io");
  const creator4 = byEmail("creator4@sellink.io");
  const brand1 = byEmail("brand@sellink.io");
  const brand2 = byEmail("brand2@sellink.io");
  const brand3 = byEmail("brand3@sellink.io");
  const brand5 = byEmail("brand5@sellink.io");
  const brand6 = byEmail("brand6@sellink.io");
  const customer1 = byEmail("customer@sellink.io");
  const customer2 = byEmail("customer2@sellink.io");
  const customer3 = byEmail("customer3@sellink.io");

  const creatorValues: (typeof creatorsTable.$inferInsert)[] = [
      { userId: creator1.id, channelName: "김아린 ARINKIM", platform: "youtube", profileUrl: "https://www.youtube.com/@_ARINKIM", avatarUrl: "/shop/creators/arinkim.jpg", followers: 70800, category: "뷰티", linkerId: linker1.id, totalCampaigns: 8, totalRevenue: "1200000" },
      { userId: creator2.id, channelName: "연두네 greeny", platform: "youtube", profileUrl: "https://www.youtube.com/@greeny0314", avatarUrl: "/shop/creators/greeny.jpg", followers: 63700, category: "육아", linkerId: linker1.id, totalCampaigns: 6, totalRevenue: "900000" },
      { userId: creator3.id, channelName: "다솔맘 홈트레이닝", platform: "youtube", profileUrl: "https://www.youtube.com/@dasolmomhomefit", avatarUrl: "/shop/creators/dasolmom.jpg", followers: 66800, category: "운동/헬스", linkerId: linker1.id, totalCampaigns: 9, totalRevenue: "1500000" },
      { userId: creator4.id, channelName: "토르로그 Thorlog", platform: "youtube", profileUrl: "https://www.youtube.com/@Thorlog", avatarUrl: "/shop/creators/thorlog.jpg", followers: 26300, category: "반려동물", linkerId: linker2.id, totalCampaigns: 4, totalRevenue: "600000" },
      { userId: creator1.id, channelName: "패션마케터 가영", platform: "youtube", profileUrl: "https://www.youtube.com/@gy_leveje", avatarUrl: "/shop/creators/gayoung.jpg", followers: 28600, category: "패션", linkerId: linker2.id, totalCampaigns: 5, totalRevenue: "750000" },
      { userId: creator2.id, channelName: "샐럽요리 selfloveyori", platform: "youtube", profileUrl: "https://www.youtube.com/@selfloveyori", avatarUrl: "/shop/creators/selflove.jpg", followers: 9800, category: "식품/건강", linkerId: linker1.id, totalCampaigns: 3, totalRevenue: "400000" },
  ];
  const creators = await insertCreatorsForMode(tx, creatorValues, mode);

  const productValues: (typeof productsTable.$inferInsert)[] = [
      { brandId: brand1.id, name: "글로우핏 콜라겐 젤리", imageUrl: "/shop/products/collagen-jelly.png", category: "식품/건강", price: "28000", commissionRate: "15", description: "피부 탄력과 보습을 위한 저분자 콜라겐 1,000mg을 담은 스틱형 젤리입니다. 비타민C를 함께 배합해 흡수를 도왔으며, 새콤달콤한 자몽맛으로 물 없이 간편하게 섭취할 수 있습니다. 하루 한 포로 데일리 이너뷰티를 챙겨보세요.", targetCustomer: "피부 탄력 관리에 관심 있는 20-50대", sellingPoints: ["저분자 콜라겐 1,000mg", "비타민C 함유", "휴대 간편한 스틱형", "새콤달콤 자몽맛"], caution: "1일 권장 섭취량을 지켜 드세요. 임산부 또는 특정 질환이 있는 경우 전문가와 상담 후 섭취하시기 바랍니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand2.id, name: "맘케어 유아 영양제 세트", imageUrl: "/shop/products/kids-vitamins.png", category: "육아", price: "45000", commissionRate: "12", description: "성장기 아이에게 필요한 핵심 영양소를 한 번에 챙기는 종합 세트입니다. 두뇌 발달을 돕는 DHA, 면역에 도움을 주는 아연, 뼈 건강을 위한 비타민D를 균형 있게 담았습니다. 아이들이 좋아하는 맛으로 거부감 없이 섭취할 수 있습니다.", targetCustomer: "1-5세 유아를 둔 부모", sellingPoints: ["DHA·아연·비타민D", "성장기 맞춤 배합", "아이가 좋아하는 맛", "3종 종합 세트"], caution: "권장 섭취량을 초과하지 마세요. 알레르기 체질이거나 약을 복용 중인 경우 섭취 전 전문가와 상담하세요.", stockStatus: "in_stock", status: "pending" },
      { brandId: brand3.id, name: "홈핏 접이식 요가매트", imageUrl: "/shop/products/yoga-mat.png", category: "운동/헬스", price: "39000", commissionRate: "18", description: "휴대성과 쿠셔닝을 모두 갖춘 프리미엄 접이식 요가매트입니다. 친환경 TPE 소재에 6mm 두께로 무릎과 관절을 편안하게 보호하며, 양면 미끄럼 방지 처리로 안정적인 자세를 잡아줍니다. 접어서 가방에 넣어 어디서든 홈트와 요가를 즐기세요.", targetCustomer: "홈트와 요가를 즐기는 20-50대", sellingPoints: ["친환경 TPE 소재", "6mm 쿠셔닝", "양면 미끄럼 방지", "접이식 휴대 설계"], caution: "최초 개봉 시 특유의 냄새가 날 수 있으며 통풍이 잘 되는 곳에 두면 사라집니다. 날카로운 물체에 닿지 않도록 주의하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand3.id, name: "홈핏 저항 밴드 세트", imageUrl: "/shop/products/resistance-bands.png", category: "운동/헬스", price: "25000", commissionRate: "20", description: "초보자부터 전문가까지 사용할 수 있는 5단계 강도의 저항 밴드 세트입니다. 친환경 천연고무 소재로 탄성과 내구성이 뛰어나며, 상·하체는 물론 전신 근력 운동에 활용할 수 있습니다. 전용 파우치가 포함되어 보관과 휴대가 편리합니다.", targetCustomer: "홈트 초보자부터 전문가까지", sellingPoints: ["5단계 강도 구성", "친환경 천연고무", "전신 운동 활용", "전용 파우치 포함"], caution: "운동 전 밴드의 손상 여부를 확인하고 과도하게 늘리지 마세요. 얼굴 방향으로 당기지 않도록 주의하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand1.id, name: "글로우핏 다이어트 티", imageUrl: "/shop/products/diet-tea.png", category: "식품/건강", price: "22000", commissionRate: "14", description: "식이 관리를 돕는 천연 허브 블렌딩 티입니다. 카페인을 첨가하지 않아 자기 전에도 부담 없이 즐길 수 있으며, 깔끔하고 은은한 풍미로 데일리 티로 마시기 좋습니다. 따뜻하게 또는 차갑게 우려 취향껏 즐기세요.", targetCustomer: "건강한 식이 관리에 관심 있는 분", sellingPoints: ["천연 허브 블렌딩", "카페인 무첨가", "은은한 풍미", "온·냉 모두 가능"], caution: "본 제품은 의약품이 아니며 균형 잡힌 식단·운동과 병행할 때 도움이 됩니다. 특정 허브에 알레르기가 있는 경우 성분을 확인 후 드세요.", stockStatus: "low_stock", status: "active" },
      { brandId: brand2.id, name: "맘케어 순면 포대기", imageUrl: "/shop/products/baby-wrap.png", category: "육아", price: "35000", commissionRate: "10", description: "신생아의 연약한 피부를 위한 100% 순면 포대기입니다. 피부 자극을 최소화한 저자극 원단으로 사계절 사용이 가능하며, 통기성이 좋아 땀이 많은 아기도 보송하게 감싸줍니다. 세탁 후에도 형태가 잘 유지됩니다.", targetCustomer: "신생아를 둔 부모", sellingPoints: ["100% 순면", "피부 저자극 원단", "사계절 사용", "우수한 통기성"], caution: "첫 사용 전 한 번 세탁 후 사용하세요. 표백제 사용을 피하고 직사광선에서 건조하면 변형될 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand3.id, name: "홈핏 스마트 줄넘기", imageUrl: "/shop/products/smart-jumprope.png", category: "운동/헬스", price: "48000", commissionRate: "16", description: "운동량을 자동으로 기록하는 스마트 줄넘기입니다. 횟수와 소모 칼로리, 운동 시간을 LCD 화면에 실시간으로 표시하며, USB 충전식으로 건전지 교체가 필요 없습니다. 무선 모드를 지원해 좁은 실내에서도 층간소음 걱정 없이 운동할 수 있습니다.", targetCustomer: "실내 유산소 운동을 찾는 전 연령대", sellingPoints: ["횟수·칼로리 자동 기록", "LCD 실시간 표시", "USB 충전식", "무선 모드 지원"], caution: "충전 중에는 사용하지 마세요. 물에 직접 닿지 않도록 하고 사용 후 마른 천으로 닦아 보관하세요.", stockStatus: "in_stock", status: "pending" },
      { brandId: brand5.id, name: "데일리모드 오버핏 후드 스웨트셔츠", imageUrl: "/shop/products/hoodie-sweatshirt.png", category: "의류", price: "49000", commissionRate: "17", description: "부드러운 기모 안감으로 포근하게 입는 오버핏 후드 스웨트셔츠입니다. 적당한 두께의 코튼 혼방 원단으로 사계절 활용도가 높으며, 떨어지는 핏과 넉넉한 품으로 편안한 데일리룩을 완성합니다. 군더더기 없는 디자인으로 누구나 부담 없이 매치할 수 있습니다.", targetCustomer: "편안한 데일리룩을 찾는 10-30대", sellingPoints: ["기모 안감", "코튼 혼방 원단", "오버핏 실루엣", "데일리 활용"], caution: "첫 세탁 시 단독으로 찬물 세탁을 권장합니다. 건조기 사용 시 수축될 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 크루넥 니트 스웨터", imageUrl: "/shop/products/knit-sweater.png", category: "의류", price: "59000", commissionRate: "16", description: "부드러운 감촉과 탄탄한 짜임이 돋보이는 크루넥 니트 스웨터입니다. 보풀이 적은 고급 아크릴 혼방사로 형태 변형이 적고 관리가 편리하며, 베이직한 라운드넥 디자인으로 이너부터 단독 착용까지 다양하게 연출할 수 있습니다.", targetCustomer: "베이직한 니트를 찾는 20-40대", sellingPoints: ["보풀 적은 혼방사", "탄탄한 짜임", "형태 안정성", "데일리 베이직"], caution: "변형 방지를 위해 손세탁 또는 드라이클리닝을 권장합니다. 옷걸이 보관 시 늘어날 수 있어 접어서 보관하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 와이드핏 데님 팬츠", imageUrl: "/shop/products/denim-pants.png", category: "의류", price: "54000", commissionRate: "15", description: "트렌디한 실루엣의 와이드핏 데님 팬츠입니다. 적당한 무게감의 데님 원단으로 자연스러운 주름과 핏을 살렸으며, 다리 라인을 편안하게 감싸 활동성이 뛰어납니다. 어떤 상의와도 잘 어울려 매일 손이 가는 기본 데님입니다.", targetCustomer: "와이드 데님을 즐기는 10-30대", sellingPoints: ["와이드핏 실루엣", "적당한 무게감", "뛰어난 활동성", "데일리 매치"], caution: "이염될 수 있으니 밝은 의류와 분리 세탁하세요. 뒤집어 세탁하면 색 빠짐을 줄일 수 있습니다.", stockStatus: "low_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 오버사이즈 린넨 셔츠", imageUrl: "/shop/products/linen-shirt.png", category: "의류", price: "45000", commissionRate: "16", description: "통기성이 우수한 린넨 혼방 소재의 오버사이즈 셔츠입니다. 여름철에도 시원하게 착용할 수 있으며, 자연스러운 구김이 멋스러운 분위기를 더합니다. 단독으로도, 가볍게 걸치는 아우터로도 활용도가 높은 여름 필수 아이템입니다.", targetCustomer: "여름 데일리룩을 찾는 20-40대", sellingPoints: ["우수한 통기성", "린넨 혼방 소재", "오버사이즈 핏", "다양한 연출"], caution: "린넨 특성상 구김이 생길 수 있습니다. 고온 다림질 시 변색될 수 있으니 중온으로 다려주세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 클래식 트렌치 코트", imageUrl: "/shop/products/trench-coat.png", category: "의류", price: "129000", commissionRate: "14", description: "시즌리스로 활용 가능한 클래식 트렌치 코트입니다. 탄탄한 코튼 개버딘 원단에 더블 브레스트 디자인과 허리 벨트로 세련된 실루엣을 완성합니다. 간절기 아우터로 제격이며, 캐주얼부터 포멀룩까지 폭넓게 매치할 수 있습니다.", targetCustomer: "클래식한 아우터를 찾는 20-50대", sellingPoints: ["코튼 개버딘 원단", "더블 브레스트", "허리 벨트 포함", "시즌리스 아이템"], caution: "오염 시 드라이클리닝을 권장합니다. 장기간 보관 시 통풍이 잘 되는 곳에 옷걸이에 걸어 보관하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 라탄 우드 무드등", imageUrl: "/shop/products/rattan-lamp.png", category: "인테리어", price: "38000", commissionRate: "16", description: "은은한 빛으로 공간 분위기를 살려주는 라탄 우드 무드등입니다. 천연 라탄과 원목을 결합해 따뜻한 질감을 더했으며, 부드러운 전구색 조명이 침실과 거실 어디에나 아늑한 무드를 연출합니다. USB 전원으로 간편하게 사용할 수 있습니다.", targetCustomer: "분위기 있는 조명을 찾는 1인 가구·신혼부부", sellingPoints: ["천연 라탄·원목 소재", "따뜻한 전구색 조명", "USB 전원 사용", "공간 무드 연출"], caution: "물기가 있는 곳에서 사용하지 마세요. 전구 교체 시 전원을 분리한 후 진행하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 세라믹 플라워 베이스", imageUrl: "/shop/products/ceramic-vase.png", category: "인테리어", price: "29000", commissionRate: "15", description: "매트한 질감이 고급스러운 세라믹 플라워 베이스입니다. 군더더기 없는 곡선 디자인으로 생화는 물론 드라이플라워와도 잘 어울리며, 단독으로 두어도 오브제 역할을 톡톡히 합니다. 어떤 인테리어에도 자연스럽게 녹아드는 베이직 컬러입니다.", targetCustomer: "홈 스타일링에 관심 있는 2030", sellingPoints: ["매트 세라믹 질감", "생화·드라이플라워 모두", "오브제 활용 가능", "베이직 컬러"], caution: "도자기 특성상 충격에 깨질 수 있으니 취급에 주의하세요. 급격한 온도 변화를 피해주세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 코튼 니트 쿠션 커버", imageUrl: "/shop/products/knit-cushion.png", category: "인테리어", price: "22000", commissionRate: "14", description: "도톰한 짜임이 포근한 코튼 니트 쿠션 커버입니다. 부드러운 감촉의 면 혼방 소재로 사계절 사용이 가능하며, 차분한 베이지 톤이 소파와 침대를 한층 아늑하게 만들어줍니다. 지퍼형으로 커버만 분리해 세탁할 수 있습니다.", targetCustomer: "포근한 홈 무드를 원하는 분", sellingPoints: ["도톰한 니트 짜임", "면 혼방 소재", "지퍼형 분리 세탁", "차분한 베이지 톤"], caution: "쿠션 솜은 포함되지 않은 커버 단품입니다. 단독 찬물 세탁을 권장합니다.", stockStatus: "low_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 우드 리드 디퓨저", imageUrl: "/shop/products/reed-diffuser.png", category: "인테리어", price: "26000", commissionRate: "15", description: "은은한 향이 오래 지속되는 우드 리드 디퓨저입니다. 라탄 스틱이 향을 천천히 발산해 과하지 않게 공간을 채우며, 깔끔한 글라스 보틀 디자인으로 어디에 두어도 인테리어 소품이 됩니다. 현관, 욕실, 거실에 두기 좋습니다.", targetCustomer: "은은한 룸 프래그런스를 찾는 분", sellingPoints: ["오래 지속되는 향", "라탄 스틱 포함", "깔끔한 글라스 보틀", "공간별 활용"], caution: "직사광선을 피해 보관하세요. 내용물이 피부나 눈에 닿지 않도록 주의하고, 도장면 위에 직접 올려두지 마세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 미니멀 우드 벽시계", imageUrl: "/shop/products/wall-clock.png", category: "인테리어", price: "34000", commissionRate: "16", description: "깔끔한 원목 프레임의 미니멀 벽시계입니다. 군더더기 없는 화이트 문자판과 무소음 무브먼트로 조용한 공간에서도 부담이 없으며, 어떤 벽에 걸어도 잘 어울리는 시야가 넓은 디자인입니다. 거실, 침실, 주방 어디에나 무난하게 매치됩니다.", targetCustomer: "심플한 인테리어를 선호하는 분", sellingPoints: ["원목 프레임", "무소음 무브먼트", "넓은 시야 디자인", "공간 범용성"], caution: "건전지(AA 1개)는 포함되어 있지 않습니다. 습기가 많은 곳에는 설치를 피해주세요.", stockStatus: "in_stock", status: "active" },
  ];
  for (const pv of productValues) {
    if (pv.imageUrl) {
      pv.images = [
        pv.imageUrl,
        pv.imageUrl.replace(".png", "-detail.png"),
        pv.imageUrl.replace(".png", "-styled.png"),
      ];
    }
  }
  const products = await insertProductsForMode(tx, productValues, mode);

  if (mode === "additive") {
    return {
      users: users.length,
      creators: creators.length,
      products: products.length,
      deals: 0,
    };
  }

  const [colla, , yoga, band, tea, wrap] = products;
  const [, , c3, c4, c5, c6] = creators;
  const c1 = creators[0]!;
  const c2 = creators[1]!;

  await tx.insert(dealsTable).values([
    { productId: yoga!.id, brandId: brand3.id, linkerId: linker1.id, creatorId: c3!.id, status: "in_progress", trackingLink: "https://sell.ink/D4E5F6", discountCode: "HOME15", clicks: 2150, salesCount: 95, revenue: "3705000", linkerCommission: "333450", creatorCommission: "333450", proposalMessage: "요가·홈트 콘텐츠와 완벽한 조합입니다." },
    { productId: colla!.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c1.id, status: "in_progress", trackingLink: "https://sell.ink/J1K2L3", discountCode: "GLOW15", clicks: 4230, salesCount: 321, revenue: "8988000", linkerCommission: "673350", creatorCommission: "673350", proposalMessage: "뷰티 콘텐츠에 잘 맞는 콜라겐 제품입니다." },
    { productId: tea!.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c6!.id, status: "in_progress", trackingLink: "https://sell.ink/M4N5O6", discountCode: "GREEN10", clicks: 980, salesCount: 67, revenue: "1474000", linkerCommission: "103180", creatorCommission: "103180", proposalMessage: "건강 식품 채널과 잘 어울리는 다이어트 티입니다." },
    { productId: band!.id, brandId: brand3.id, linkerId: linker2.id, creatorId: c4!.id, status: "completed", trackingLink: "https://sell.ink/P7Q8R9", discountCode: "BAND20", clicks: 5670, salesCount: 412, revenue: "10300000", linkerCommission: "1030000", creatorCommission: "1030000" },
    { productId: wrap!.id, brandId: brand2.id, linkerId: linker1.id, creatorId: c2.id, status: "accepted", trackingLink: "https://sell.ink/S1T2U3", discountCode: "BABY10", clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "육아 채널에서 포대기 협업 부탁드립니다." },
    { productId: yoga!.id, brandId: brand3.id, linkerId: linker1.id, creatorId: c6!.id, status: "rejected", trackingLink: null, discountCode: null, clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "요가매트 리뷰 콘텐츠 제안드립니다." },
  ]);

  await tx.insert(settlementsTable).values([
    { userId: linker1.id, role: "linker", amount: "850000", status: "pending", memo: "4월 딜 수익 정산 신청" },
    { userId: creator3.id, role: "creator", amount: "691890", status: "pending", memo: "3-4월 캠페인 수익" },
    { userId: linker2.id, role: "linker", amount: "1030000", status: "approved", memo: "밴드 세트 캠페인 정산" },
    { userId: creator1.id, role: "creator", amount: "776700", status: "paid", paidAt: new Date("2024-04-01"), memo: "Q1 정산" },
    { userId: linker1.id, role: "linker", amount: "1269145", status: "paid", paidAt: new Date("2024-03-15"), memo: "3월 정산 완료" },
  ]);

  await tx.insert(activitiesTable).values([
    { userId: linker1.id, type: "deal_proposed", message: "글로우유니에게 콜라겐 딜 제안이 전송되었습니다." },
    { userId: creator1.id, type: "deal_accepted", message: "한소희님이 딜 제안을 수락했습니다." },
    { userId: linker2.id, type: "settlement_requested", message: "링커 이서연님이 정산을 신청했습니다." },
    { userId: creator1.id, type: "settlement_paid", message: "한소희님 정산이 완료되었습니다." },
    { userId: brand3.id, type: "product_created", message: "홈핏 접이식 요가매트가 등록되었습니다." },
    { userId: linker1.id, type: "settlement_requested", message: "링커 김민준님이 정산을 신청했습니다." },
    { userId: creator3.id, type: "settlement_requested", message: "크리에이터 강태양님이 정산을 신청했습니다." },
    { userId: admin.id, type: "settlement_paid", message: "이서연님 정산이 완료되었습니다." },
  ]);

  const reviewRows = generateSeedReviews().map((r) => {
    const product = products.find((p) => p.name === r.productName)!;
    const user = byEmail(r.customerEmail);
    return {
      productId: product.id,
      userId: user.id,
      authorName: r.authorName,
      rating: r.rating,
      comment: r.comment,
      createdAt: new Date(r.createdAt),
    };
  });
  await tx.insert(reviewsTable).values(reviewRows);

  return {
    users: users.length,
    creators: creators.length,
    products: products.length,
    deals: 6,
  };
}

export interface SeedIfEmptyResult {
  seeded: boolean;
  counts?: SeedCounts;
}

export async function seedIfEmpty(
  passwordHash: string,
): Promise<SeedIfEmptyResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${SEED_LOCK_KEY})`);
    const existing = await tx
      .select({ id: productsTable.id })
      .from(productsTable)
      .limit(1);
    if (existing.length > 0) {
      return { seeded: false };
    }
    const counts = await runSeedInserts(tx, passwordHash);
    return { seeded: true, counts };
  });
}

function sameNameSet(actual: string[], expected: string[]): boolean {
  if (actual.length !== expected.length) {
    return false;
  }
  const set = new Set(actual);
  return expected.every((name) => set.has(name));
}

async function isInSyncWithSeed(tx: SeedTx): Promise<boolean> {
  const products = await tx
    .select({ name: productsTable.name })
    .from(productsTable);
  const creators = await tx
    .select({ name: creatorsTable.channelName })
    .from(creatorsTable);
  return (
    sameNameSet(
      products.map((p) => p.name),
      SEED_PRODUCT_NAMES,
    ) &&
    sameNameSet(
      creators.map((c) => c.name),
      SEED_CREATOR_NAMES,
    )
  );
}

export type SeedResyncAction =
  | "seeded"
  | "in-sync"
  | "resynced"
  | "additive-synced"
  | "skipped-has-orders";

export interface SeedResyncResult {
  action: SeedResyncAction;
  counts?: SeedCounts;
}

/**
 * Keeps the demo dataset aligned with the current seed definition.
 *
 * - Empty DB: seeds fresh (same as seedIfEmpty).
 * - Non-empty demo DB (no real shop orders) whose product/creator set differs
 *   from the seed: rebuilds the seed tables so the deployment matches the seed.
 * - Once real shop orders exist, it never touches data again — protecting live data.
 *
 * Runs inside a single transaction guarded by an advisory lock, so it is safe
 * across multiple autoscale instances and rolls back fully on error.
 */
export async function seedOrResync(
  passwordHash: string,
): Promise<SeedResyncResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${SEED_LOCK_KEY})`);

    // Non-destructive backfill: populate the images gallery for any product
    // that predates the images column. Derives [-detail, -styled] variants
    // from image_url (same filename convention as the seed). Safe to run on
    // every boot — only touches rows where images is still NULL/empty, and
    // never modifies order data.
    await tx.execute(sql`
      UPDATE products
      SET images = ARRAY[
        image_url,
        regexp_replace(image_url, '\\.png$', '-detail.png'),
        regexp_replace(image_url, '\\.png$', '-styled.png')
      ]
      WHERE image_url IS NOT NULL
        AND image_url LIKE '/shop/products/%.png'
        AND (images IS NULL OR cardinality(images) = 0)
    `);

    // Non-destructive backfill: ensure the demo customer accounts exist on
    // databases seeded before customers were added to the seed (e.g. an
    // in-sync production DB, where the product-set check short-circuits
    // before any additive user sync). Insert-if-missing by unique email only.
    const seedCustomers = [
      { name: "김소연", email: "customer@sellink.io" },
      { name: "이준호", email: "customer2@sellink.io" },
      { name: "박서윤", email: "customer3@sellink.io" },
    ];
    for (const c of seedCustomers) {
      await tx.execute(sql`
        INSERT INTO users (name, email, password_hash, role, status)
        VALUES (${c.name}, ${c.email}, ${passwordHash}, 'customer', 'active')
        ON CONFLICT (email) DO NOTHING
      `);
    }

    // Non-destructive backfill: seed the demo purchase reviews on databases
    // that predate the reviews seed (e.g. production with real orders, where
    // the destructive resync path is intentionally skipped). The review set is
    // deterministically generated, each row targets exactly one product
    // (oldest row wins if names ever collide) and is guarded by a per-row
    // NOT EXISTS on (product, author, comment), so it is idempotent,
    // self-heals partial states, and never duplicates or touches
    // user-written reviews.
    for (const r of generateSeedReviews()) {
      await tx.execute(sql`
        INSERT INTO reviews (product_id, user_id, author_name, rating, comment, created_at)
        SELECT p.id, u.id, ${r.authorName}, ${r.rating}, ${r.comment}, ${r.createdAt}::timestamptz
        FROM (
          SELECT id FROM products
          WHERE name = ${r.productName}
          ORDER BY created_at ASC, id ASC
          LIMIT 1
        ) p
        JOIN users u ON u.email = ${r.customerEmail}
        WHERE NOT EXISTS (
          SELECT 1 FROM reviews rv
          WHERE rv.product_id = p.id
            AND rv.author_name = ${r.authorName}
            AND rv.comment = ${r.comment}
        )
      `);
    }

    const existing = await tx
      .select({ id: productsTable.id })
      .from(productsTable)
      .limit(1);
    if (existing.length === 0) {
      const counts = await runSeedInserts(tx, passwordHash);
      return { action: "seeded", counts };
    }

    // Steady state: already matches the seed. Bail out before taking any
    // table locks so normal boots never interfere with live order traffic.
    if (await isInSyncWithSeed(tx)) {
      return { action: "in-sync" };
    }

    // Drift detected and a rebuild may be needed. Lock the order tables in
    // ACCESS EXCLUSIVE so no order can be inserted between the count check and
    // the rebuild (safe across autoscale instances), then re-confirm there are
    // no real orders before mutating anything.
    await tx.execute(sql`LOCK TABLE orders, order_items IN ACCESS EXCLUSIVE MODE`);
    const [orders] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(ordersTable);
    if ((orders?.count ?? 0) > 0) {
      // Real orders exist: never destroy live data. Additively insert any NEW
      // seed rows (brands/creators/products) that are missing by unique key,
      // leaving every existing row — and all order data — untouched.
      const [before] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(productsTable);
      const counts = await runSeedInserts(tx, passwordHash, "additive");
      const added = counts.products - (before?.count ?? 0);
      return {
        action: added > 0 ? "additive-synced" : "skipped-has-orders",
        counts,
      };
    }

    // FK-safe explicit deletes (children first). Never CASCADE — if any row in
    // orders/order_items referenced a product the delete would error and the
    // whole transaction would roll back, so real order data can never be lost.
    await tx.delete(reviewsTable);
    await tx.delete(activitiesTable);
    await tx.delete(settlementsTable);
    await tx.delete(dealsTable);
    await tx.delete(productsTable);
    await tx.delete(creatorsTable);
    await tx.delete(usersTable);
    const counts = await runSeedInserts(tx, passwordHash);
    return { action: "resynced", counts };
  });
}
