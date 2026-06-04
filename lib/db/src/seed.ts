import { sql } from "drizzle-orm";
import { db } from "./index";
import {
  usersTable,
  creatorsTable,
  productsTable,
  dealsTable,
  settlementsTable,
  activitiesTable,
} from "./schema";

type SeedTx = Parameters<Parameters<(typeof db)["transaction"]>[0]>[0];

const SEED_LOCK_KEY = 918273645;

export interface SeedCounts {
  users: number;
  creators: number;
  products: number;
  deals: number;
}

export async function runSeedInserts(
  tx: SeedTx,
  passwordHash: string,
): Promise<SeedCounts> {
  const users = await tx
    .insert(usersTable)
    .values([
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
    ])
    .returning();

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

  const creators = await tx
    .insert(creatorsTable)
    .values([
      { userId: creator1.id, channelName: "이사배 RISABAE", platform: "instagram", profileUrl: "https://www.instagram.com/risabae_art/", avatarUrl: "/shop/creators/risabae.jpg", followers: 1500000, category: "뷰티", linkerId: linker1.id, totalCampaigns: 24, totalRevenue: "4800000" },
      { userId: creator2.id, channelName: "헤이지니 Hey Jini", platform: "youtube", profileUrl: "https://www.youtube.com/@HeyJini", avatarUrl: "/shop/creators/heyjini.jpg", followers: 2200000, category: "육아", linkerId: linker1.id, totalCampaigns: 18, totalRevenue: "3600000" },
      { userId: creator3.id, channelName: "피지컬갤러리", platform: "youtube", profileUrl: "https://www.youtube.com/@physicalgallery", avatarUrl: "/shop/creators/physicalgallery.jpg", followers: 2900000, category: "운동/헬스", linkerId: linker1.id, totalCampaigns: 31, totalRevenue: "7500000" },
      { userId: creator4.id, channelName: "크림히어로즈 Cream Heroes", platform: "youtube", profileUrl: "https://www.youtube.com/@creamheroes", avatarUrl: "/shop/creators/creamheroes.jpg", followers: 4000000, category: "반려동물", linkerId: linker2.id, totalCampaigns: 12, totalRevenue: "2400000" },
      { userId: creator1.id, channelName: "깡스타일리스트", platform: "youtube", profileUrl: "https://www.youtube.com/channel/UC8a6z7i9qypp9PqJ_0HhBrw", avatarUrl: "/shop/creators/kangstylist.jpg", followers: 800000, category: "패션", linkerId: linker2.id, totalCampaigns: 9, totalRevenue: "1800000" },
      { userId: creator2.id, channelName: "쯔양 tzuyang", platform: "youtube", profileUrl: "https://www.youtube.com/@tzuyang6145", avatarUrl: "/shop/creators/tzuyang.jpg", followers: 11000000, category: "식품/건강", linkerId: linker1.id, totalCampaigns: 15, totalRevenue: "2800000" },
    ])
    .returning();

  const [, , c3, c4, c5, c6] = creators;
  const c1 = creators[0]!;
  const c2 = creators[1]!;

  const products = await tx
    .insert(productsTable)
    .values([
      { brandId: brand1.id, name: "글로우핏 단백질 쉐이크", imageUrl: "/shop/products/protein-shake.png", category: "식품/건강", price: "32000", commissionRate: "12", description: "운동 후 빠른 근육 회복을 돕는 고단백 저칼로리 쉐이크입니다. 분리유청단백(WPI)을 기반으로 1회 섭취 시 단백질 30g을 담았으며, 무설탕·무지방 처방으로 다이어트 식단에도 부담이 없습니다. 물이나 우유에 한 스쿱 타서 간편하게 즐기세요.", targetCustomer: "다이어트와 근력 관리를 함께 하는 20-40대", sellingPoints: ["1회 단백질 30g", "무설탕·무지방", "분리유청단백 WPI", "물·우유에 간편하게"], caution: "우유 단백질 알레르기가 있는 분은 섭취 전 성분을 확인하세요. 개봉 후에는 서늘하고 건조한 곳에 보관하고 가급적 빠르게 섭취하시기 바랍니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand1.id, name: "글로우핏 콜라겐 젤리", imageUrl: "/shop/products/collagen-jelly.png", category: "식품/건강", price: "28000", commissionRate: "15", description: "피부 탄력과 보습을 위한 저분자 콜라겐 1,000mg을 담은 스틱형 젤리입니다. 비타민C를 함께 배합해 흡수를 도왔으며, 새콤달콤한 자몽맛으로 물 없이 간편하게 섭취할 수 있습니다. 하루 한 포로 데일리 이너뷰티를 챙겨보세요.", targetCustomer: "피부 탄력 관리에 관심 있는 20-50대", sellingPoints: ["저분자 콜라겐 1,000mg", "비타민C 함유", "휴대 간편한 스틱형", "새콤달콤 자몽맛"], caution: "1일 권장 섭취량을 지켜 드세요. 임산부 또는 특정 질환이 있는 경우 전문가와 상담 후 섭취하시기 바랍니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand2.id, name: "맘케어 유기농 이유식", imageUrl: "/shop/products/baby-food.png", category: "육아", price: "18500", commissionRate: "10", description: "국내산 유기농 농산물만으로 만든 무방부제 이유식입니다. 인공 첨가물 없이 재료 본연의 맛을 살렸으며, 중탕 후 바로 먹일 수 있어 바쁜 육아에도 든든합니다. 월령별 식단에 맞춰 단계별로 선택하세요.", targetCustomer: "6개월 이상 영아를 둔 부모", sellingPoints: ["국내산 유기농 100%", "무방부제·무첨가", "중탕 후 바로 급여", "월령별 단계 구성"], caution: "개봉 후 즉시 급여하고 남은 제품은 재섭취하지 마세요. 냉장 보관하며 유통기한을 반드시 확인하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand2.id, name: "맘케어 유아 영양제 세트", imageUrl: "/shop/products/kids-vitamins.png", category: "육아", price: "45000", commissionRate: "12", description: "성장기 아이에게 필요한 핵심 영양소를 한 번에 챙기는 종합 세트입니다. 두뇌 발달을 돕는 DHA, 면역에 도움을 주는 아연, 뼈 건강을 위한 비타민D를 균형 있게 담았습니다. 아이들이 좋아하는 맛으로 거부감 없이 섭취할 수 있습니다.", targetCustomer: "1-5세 유아를 둔 부모", sellingPoints: ["DHA·아연·비타민D", "성장기 맞춤 배합", "아이가 좋아하는 맛", "3종 종합 세트"], caution: "권장 섭취량을 초과하지 마세요. 알레르기 체질이거나 약을 복용 중인 경우 섭취 전 전문가와 상담하세요.", stockStatus: "in_stock", status: "pending" },
      { brandId: brand3.id, name: "홈핏 접이식 요가매트", imageUrl: "/shop/products/yoga-mat.png", category: "운동/헬스", price: "39000", commissionRate: "18", description: "휴대성과 쿠셔닝을 모두 갖춘 프리미엄 접이식 요가매트입니다. 친환경 TPE 소재에 6mm 두께로 무릎과 관절을 편안하게 보호하며, 양면 미끄럼 방지 처리로 안정적인 자세를 잡아줍니다. 접어서 가방에 넣어 어디서든 홈트와 요가를 즐기세요.", targetCustomer: "홈트와 요가를 즐기는 20-50대", sellingPoints: ["친환경 TPE 소재", "6mm 쿠셔닝", "양면 미끄럼 방지", "접이식 휴대 설계"], caution: "최초 개봉 시 특유의 냄새가 날 수 있으며 통풍이 잘 되는 곳에 두면 사라집니다. 날카로운 물체에 닿지 않도록 주의하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand3.id, name: "홈핏 저항 밴드 세트", imageUrl: "/shop/products/resistance-bands.png", category: "운동/헬스", price: "25000", commissionRate: "20", description: "초보자부터 전문가까지 사용할 수 있는 5단계 강도의 저항 밴드 세트입니다. 친환경 천연고무 소재로 탄성과 내구성이 뛰어나며, 상·하체는 물론 전신 근력 운동에 활용할 수 있습니다. 전용 파우치가 포함되어 보관과 휴대가 편리합니다.", targetCustomer: "홈트 초보자부터 전문가까지", sellingPoints: ["5단계 강도 구성", "친환경 천연고무", "전신 운동 활용", "전용 파우치 포함"], caution: "운동 전 밴드의 손상 여부를 확인하고 과도하게 늘리지 마세요. 얼굴 방향으로 당기지 않도록 주의하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand1.id, name: "글로우핏 다이어트 티", imageUrl: "/shop/products/diet-tea.png", category: "식품/건강", price: "22000", commissionRate: "14", description: "식이 관리를 돕는 천연 허브 블렌딩 티입니다. 카페인을 첨가하지 않아 자기 전에도 부담 없이 즐길 수 있으며, 깔끔하고 은은한 풍미로 데일리 티로 마시기 좋습니다. 따뜻하게 또는 차갑게 우려 취향껏 즐기세요.", targetCustomer: "건강한 식이 관리에 관심 있는 분", sellingPoints: ["천연 허브 블렌딩", "카페인 무첨가", "은은한 풍미", "온·냉 모두 가능"], caution: "본 제품은 의약품이 아니며 균형 잡힌 식단·운동과 병행할 때 도움이 됩니다. 특정 허브에 알레르기가 있는 경우 성분을 확인 후 드세요.", stockStatus: "low_stock", status: "active" },
      { brandId: brand2.id, name: "맘케어 순면 포대기", imageUrl: "/shop/products/baby-wrap.png", category: "육아", price: "35000", commissionRate: "10", description: "신생아의 연약한 피부를 위한 100% 순면 포대기입니다. 피부 자극을 최소화한 저자극 원단으로 사계절 사용이 가능하며, 통기성이 좋아 땀이 많은 아기도 보송하게 감싸줍니다. 세탁 후에도 형태가 잘 유지됩니다.", targetCustomer: "신생아를 둔 부모", sellingPoints: ["100% 순면", "피부 저자극 원단", "사계절 사용", "우수한 통기성"], caution: "첫 사용 전 한 번 세탁 후 사용하세요. 표백제 사용을 피하고 직사광선에서 건조하면 변형될 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand3.id, name: "홈핏 스마트 줄넘기", imageUrl: "/shop/products/smart-jumprope.png", category: "운동/헬스", price: "48000", commissionRate: "16", description: "운동량을 자동으로 기록하는 스마트 줄넘기입니다. 횟수와 소모 칼로리, 운동 시간을 LCD 화면에 실시간으로 표시하며, USB 충전식으로 건전지 교체가 필요 없습니다. 무선 모드를 지원해 좁은 실내에서도 층간소음 걱정 없이 운동할 수 있습니다.", targetCustomer: "실내 유산소 운동을 찾는 전 연령대", sellingPoints: ["횟수·칼로리 자동 기록", "LCD 실시간 표시", "USB 충전식", "무선 모드 지원"], caution: "충전 중에는 사용하지 마세요. 물에 직접 닿지 않도록 하고 사용 후 마른 천으로 닦아 보관하세요.", stockStatus: "in_stock", status: "pending" },
      { brandId: brand1.id, name: "글로우핏 슬리밍 크림", imageUrl: "/shop/products/slimming-cream.png", category: "뷰티", price: "58000", commissionRate: "13", description: "탄력 있는 보디라인 관리를 돕는 슬리밍 크림입니다. 카페인과 식물성 추출물을 배합해 마사지 시 매끄럽게 발리며, 흡수가 빠르고 끈적임이 적어 사용감이 가볍습니다. 샤워 후 원하는 부위에 충분히 발라 마사지하세요.", targetCustomer: "보디라인 케어에 관심 있는 분", sellingPoints: ["카페인·식물성 추출물", "빠른 흡수, 가벼운 사용감", "매끄러운 마사지감", "샤워 후 데일리 케어"], caution: "상처나 염증이 있는 부위에는 사용하지 마세요. 사용 중 이상 반응이 나타나면 사용을 중단하고 전문가와 상담하세요.", stockStatus: "in_stock", status: "active" },
    ])
    .returning();

  const [p1, p2, p3, , p5, p6, p7, p8, , p10] = products;

  await tx.insert(dealsTable).values([
    { productId: p1!.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c3!.id, status: "in_progress", trackingLink: "https://sell.ink/A1B2C3", discountCode: "FIT10", clicks: 3420, salesCount: 187, revenue: "5984000", linkerCommission: "358440", creatorCommission: "358440", proposalMessage: "헬스 채널에 최적화된 단백질 제품 제안드립니다." },
    { productId: p5!.id, brandId: brand3.id, linkerId: linker1.id, creatorId: c3!.id, status: "in_progress", trackingLink: "https://sell.ink/D4E5F6", discountCode: "HOME15", clicks: 2150, salesCount: 95, revenue: "3705000", linkerCommission: "333450", creatorCommission: "333450", proposalMessage: "요가·홈트 콘텐츠와 완벽한 조합입니다." },
    { productId: p3!.id, brandId: brand2.id, linkerId: linker1.id, creatorId: c2.id, status: "in_progress", trackingLink: "https://sell.ink/G7H8I9", discountCode: "MOM10", clicks: 1890, salesCount: 143, revenue: "2645500", linkerCommission: "132275", creatorCommission: "132275", proposalMessage: "육아 채널과 딱 맞는 이유식 제품입니다." },
    { productId: p2!.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c1.id, status: "in_progress", trackingLink: "https://sell.ink/J1K2L3", discountCode: "GLOW15", clicks: 4230, salesCount: 321, revenue: "8988000", linkerCommission: "673350", creatorCommission: "673350", proposalMessage: "뷰티 콘텐츠에 잘 맞는 콜라겐 제품입니다." },
    { productId: p7!.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c6!.id, status: "in_progress", trackingLink: "https://sell.ink/M4N5O6", discountCode: "GREEN10", clicks: 980, salesCount: 67, revenue: "1474000", linkerCommission: "103180", creatorCommission: "103180", proposalMessage: "건강 식품 채널과 잘 어울리는 다이어트 티입니다." },
    { productId: p6!.id, brandId: brand3.id, linkerId: linker2.id, creatorId: c4!.id, status: "completed", trackingLink: "https://sell.ink/P7Q8R9", discountCode: "BAND20", clicks: 5670, salesCount: 412, revenue: "10300000", linkerCommission: "1030000", creatorCommission: "1030000" },
    { productId: p10!.id, brandId: brand1.id, linkerId: linker2.id, creatorId: c5!.id, status: "proposed", trackingLink: null, discountCode: null, clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "패션 채널에서 슬리밍 크림 협업 제안드립니다." },
    { productId: p8!.id, brandId: brand2.id, linkerId: linker1.id, creatorId: c2.id, status: "accepted", trackingLink: "https://sell.ink/S1T2U3", discountCode: "BABY10", clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "육아 채널에서 포대기 협업 부탁드립니다." },
    { productId: p1!.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c1.id, status: "in_progress", trackingLink: "https://sell.ink/V4W5X6", discountCode: "FIT12", clicks: 1200, salesCount: 54, revenue: "1728000", linkerCommission: "103680", creatorCommission: "103680" },
    { productId: p5!.id, brandId: brand3.id, linkerId: linker1.id, creatorId: c6!.id, status: "rejected", trackingLink: null, discountCode: null, clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "요가매트 리뷰 콘텐츠 제안드립니다." },
  ]);

  await tx.insert(settlementsTable).values([
    { userId: linker1.id, role: "linker", amount: "850000", status: "pending", memo: "4월 딜 수익 정산 신청" },
    { userId: creator3.id, role: "creator", amount: "691890", status: "pending", memo: "3-4월 캠페인 수익" },
    { userId: linker2.id, role: "linker", amount: "1030000", status: "approved", memo: "밴드 세트 캠페인 정산" },
    { userId: creator1.id, role: "creator", amount: "776700", status: "paid", paidAt: new Date("2024-04-01"), memo: "Q1 정산" },
    { userId: linker1.id, role: "linker", amount: "1269145", status: "paid", paidAt: new Date("2024-03-15"), memo: "3월 정산 완료" },
  ]);

  await tx.insert(activitiesTable).values([
    { userId: brand1.id, type: "product_created", message: "글로우핏 단백질 쉐이크가 등록되었습니다." },
    { userId: linker1.id, type: "deal_proposed", message: "핏라이프짐에게 딜 제안이 전송되었습니다." },
    { userId: creator3.id, type: "deal_accepted", message: "강태양님이 딜 제안을 수락했습니다." },
    { userId: linker1.id, type: "deal_proposed", message: "글로우유니에게 콜라겐 딜 제안이 전송되었습니다." },
    { userId: creator1.id, type: "deal_accepted", message: "한소희님이 딜 제안을 수락했습니다." },
    { userId: linker2.id, type: "settlement_requested", message: "링커 이서연님이 정산을 신청했습니다." },
    { userId: creator1.id, type: "settlement_paid", message: "한소희님 정산이 완료되었습니다." },
    { userId: brand3.id, type: "product_created", message: "홈핏 접이식 요가매트가 등록되었습니다." },
    { userId: creator2.id, type: "deal_accepted", message: "맘스노트님이 이유식 딜 제안을 수락했습니다." },
    { userId: linker1.id, type: "settlement_requested", message: "링커 김민준님이 정산을 신청했습니다." },
    { userId: creator3.id, type: "settlement_requested", message: "크리에이터 강태양님이 정산을 신청했습니다." },
    { userId: admin.id, type: "settlement_paid", message: "이서연님 정산이 완료되었습니다." },
  ]);

  return {
    users: users.length,
    creators: creators.length,
    products: products.length,
    deals: 10,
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
