import bcrypt from "bcryptjs";
import { db, usersTable, creatorsTable, productsTable, dealsTable, settlementsTable, activitiesTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const HASH = await bcrypt.hash("password123", 10);

async function seed() {
  console.log("Seeding database...");

  await db.execute(sql`TRUNCATE TABLE activities, settlements, deals, products, creators, users RESTART IDENTITY CASCADE`);

  const users = await db.insert(usersTable).values([
    { name: "Sellink Admin", email: "admin@sellink.io", passwordHash: HASH, role: "admin", status: "active" },
    { name: "김민준", email: "linker@sellink.io", passwordHash: HASH, role: "linker", status: "active" },
    { name: "이서연", email: "linker2@sellink.io", passwordHash: HASH, role: "linker", status: "active" },
    { name: "박지훈", email: "linker3@sellink.io", passwordHash: HASH, role: "linker", status: "pending" },
    { name: "한소희", email: "creator@sellink.io", passwordHash: HASH, role: "creator", status: "active" },
    { name: "최유나", email: "creator2@sellink.io", passwordHash: HASH, role: "creator", status: "active" },
    { name: "강태양", email: "creator3@sellink.io", passwordHash: HASH, role: "creator", status: "active" },
    { name: "윤서진", email: "creator4@sellink.io", passwordHash: HASH, role: "creator", status: "pending" },
    { name: "Glowfit", email: "brand@sellink.io", passwordHash: HASH, role: "brand", status: "active" },
    { name: "Mom&Care", email: "brand2@sellink.io", passwordHash: HASH, role: "brand", status: "active" },
    { name: "HomeFit", email: "brand3@sellink.io", passwordHash: HASH, role: "brand", status: "active" },
    { name: "PetDaily", email: "brand4@sellink.io", passwordHash: HASH, role: "brand", status: "pending" },
  ]).returning();

  const byEmail = (email: string) => users.find(u => u.email === email)!;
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

  const creators = await db.insert(creatorsTable).values([
    { userId: creator1.id, channelName: "@글로우유니", platform: "instagram", followers: 85000, category: "뷰티", linkerId: linker1.id, totalCampaigns: 24, totalRevenue: "4800000" },
    { userId: creator2.id, channelName: "@맘스노트", platform: "youtube", followers: 120000, category: "육아", linkerId: linker1.id, totalCampaigns: 18, totalRevenue: "3600000" },
    { userId: creator3.id, channelName: "@핏라이프짐", platform: "youtube", followers: 200000, category: "운동/헬스", linkerId: linker1.id, totalCampaigns: 31, totalRevenue: "7500000" },
    { userId: creator4.id, channelName: "@펫러버99", platform: "tiktok", followers: 310000, category: "반려동물", linkerId: linker2.id, totalCampaigns: 12, totalRevenue: "2400000" },
    { userId: creator1.id, channelName: "@데일리룩북", platform: "instagram", followers: 67000, category: "패션", linkerId: linker2.id, totalCampaigns: 9, totalRevenue: "1800000" },
    { userId: creator2.id, channelName: "@그린이터", platform: "instagram", followers: 95000, category: "식품/건강", linkerId: linker1.id, totalCampaigns: 15, totalRevenue: "2800000" },
  ]).returning();

  const [c1, c2, c3, c4, c5, c6] = creators;

  const products = await db.insert(productsTable).values([
    { brandId: brand1.id, name: "글로우핏 단백질 쉐이크", category: "식품/건강", price: "32000", commissionRate: "12", description: "고단백 저칼로리 프리미엄 단백질 쉐이크", targetCustomer: "다이어트 중인 20-40대", sellingPoints: ["단백질 30g", "무설탕", "천연 원료"], stockStatus: "in_stock", status: "active" },
    { brandId: brand1.id, name: "글로우핏 콜라겐 젤리", category: "식품/건강", price: "28000", commissionRate: "15", description: "피부 탄력 개선 고함량 콜라겐 젤리", targetCustomer: "피부 관리에 관심 있는 여성", sellingPoints: ["콜라겐 1000mg", "맛있는 젤리 타입"], stockStatus: "in_stock", status: "active" },
    { brandId: brand2.id, name: "맘케어 유기농 이유식", category: "육아", price: "18500", commissionRate: "10", description: "100% 유기농 재료로 만든 건강한 이유식", targetCustomer: "6개월 이상 영아를 둔 부모", sellingPoints: ["무방부제", "국내산 유기농"], stockStatus: "in_stock", status: "active" },
    { brandId: brand2.id, name: "맘케어 유아 영양제 세트", category: "육아", price: "45000", commissionRate: "12", description: "성장기 아이에게 필요한 영양소 종합 세트", targetCustomer: "1-5세 유아를 둔 부모", sellingPoints: ["DHA", "아연", "비타민D"], stockStatus: "in_stock", status: "pending" },
    { brandId: brand3.id, name: "홈핏 접이식 요가매트", category: "운동/헬스", price: "39000", commissionRate: "18", description: "휴대성과 기능성을 겸비한 프리미엄 요가매트", targetCustomer: "홈트족 20-50대", sellingPoints: ["TPE 소재", "6mm 두께", "미끄럼 방지"], stockStatus: "in_stock", status: "active" },
    { brandId: brand3.id, name: "홈핏 저항 밴드 세트", category: "운동/헬스", price: "25000", commissionRate: "20", description: "5단계 강도의 저항 밴드 세트", targetCustomer: "홈트 초보자부터 전문가까지", sellingPoints: ["5단계 저항", "친환경 천연고무"], stockStatus: "in_stock", status: "active" },
    { brandId: brand1.id, name: "글로우핏 다이어트 티", category: "식품/건강", price: "22000", commissionRate: "14", description: "다이어트 도움 허브 블렌딩 티", targetCustomer: "다이어트 관심 여성", sellingPoints: ["천연 허브", "카페인 무첨가"], stockStatus: "low_stock", status: "active" },
    { brandId: brand2.id, name: "맘케어 순면 포대기", category: "육아", price: "35000", commissionRate: "10", description: "신생아용 100% 순면 포대기", targetCustomer: "신생아 부모", sellingPoints: ["100% 순면", "피부 저자극"], stockStatus: "in_stock", status: "active" },
    { brandId: brand3.id, name: "홈핏 스마트 줄넘기", category: "운동/헬스", price: "48000", commissionRate: "16", description: "횟수·칼로리 자동 카운팅 스마트 줄넘기", targetCustomer: "운동 관심 전 연령대", sellingPoints: ["자동 카운팅", "USB 충전"], stockStatus: "in_stock", status: "pending" },
    { brandId: brand1.id, name: "글로우핏 슬리밍 크림", category: "뷰티", price: "58000", commissionRate: "13", description: "보디 라인을 케어하는 슬리밍 크림", targetCustomer: "보디케어 관심 여성", sellingPoints: ["카페인 성분", "탄력 개선"], stockStatus: "in_stock", status: "active" },
  ]).returning();

  const [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10] = products;

  const deals = await db.insert(dealsTable).values([
    { productId: p1.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c3.id, status: "in_progress", trackingLink: "https://sell.ink/A1B2C3", discountCode: "FIT10", clicks: 3420, salesCount: 187, revenue: "5984000", linkerCommission: "358440", creatorCommission: "358440", proposalMessage: "헬스 채널에 최적화된 단백질 제품 제안드립니다." },
    { productId: p5.id, brandId: brand3.id, linkerId: linker1.id, creatorId: c3.id, status: "in_progress", trackingLink: "https://sell.ink/D4E5F6", discountCode: "HOME15", clicks: 2150, salesCount: 95, revenue: "3705000", linkerCommission: "333450", creatorCommission: "333450", proposalMessage: "요가·홈트 콘텐츠와 완벽한 조합입니다." },
    { productId: p3.id, brandId: brand2.id, linkerId: linker1.id, creatorId: c2.id, status: "in_progress", trackingLink: "https://sell.ink/G7H8I9", discountCode: "MOM10", clicks: 1890, salesCount: 143, revenue: "2645500", linkerCommission: "132275", creatorCommission: "132275", proposalMessage: "육아 채널과 딱 맞는 이유식 제품입니다." },
    { productId: p2.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c1.id, status: "in_progress", trackingLink: "https://sell.ink/J1K2L3", discountCode: "GLOW15", clicks: 4230, salesCount: 321, revenue: "8988000", linkerCommission: "673350", creatorCommission: "673350", proposalMessage: "뷰티 콘텐츠에 잘 맞는 콜라겐 제품입니다." },
    { productId: p7.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c6.id, status: "in_progress", trackingLink: "https://sell.ink/M4N5O6", discountCode: "GREEN10", clicks: 980, salesCount: 67, revenue: "1474000", linkerCommission: "103180", creatorCommission: "103180", proposalMessage: "건강 식품 채널과 잘 어울리는 다이어트 티입니다." },
    { productId: p6.id, brandId: brand3.id, linkerId: linker2.id, creatorId: c4.id, status: "completed", trackingLink: "https://sell.ink/P7Q8R9", discountCode: "BAND20", clicks: 5670, salesCount: 412, revenue: "10300000", linkerCommission: "1030000", creatorCommission: "1030000" },
    { productId: p10.id, brandId: brand1.id, linkerId: linker2.id, creatorId: c5.id, status: "proposed", trackingLink: null, discountCode: null, clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "패션 채널에서 슬리밍 크림 협업 제안드립니다." },
    { productId: p8.id, brandId: brand2.id, linkerId: linker1.id, creatorId: c2.id, status: "accepted", trackingLink: "https://sell.ink/S1T2U3", discountCode: "BABY10", clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "육아 채널에서 포대기 협업 부탁드립니다." },
    { productId: p1.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c1.id, status: "in_progress", trackingLink: "https://sell.ink/V4W5X6", discountCode: "FIT12", clicks: 1200, salesCount: 54, revenue: "1728000", linkerCommission: "103680", creatorCommission: "103680" },
    { productId: p5.id, brandId: brand3.id, linkerId: linker1.id, creatorId: c6.id, status: "rejected", trackingLink: null, discountCode: null, clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "요가매트 리뷰 콘텐츠 제안드립니다." },
  ]).returning();

  const [d1, d2, d3] = deals;

  await db.insert(settlementsTable).values([
    { userId: linker1.id, role: "linker", amount: "850000", status: "pending", memo: "4월 딜 수익 정산 신청" },
    { userId: creator3.id, role: "creator", amount: "691890", status: "pending", memo: "3-4월 캠페인 수익" },
    { userId: linker2.id, role: "linker", amount: "1030000", status: "approved", memo: "밴드 세트 캠페인 정산" },
    { userId: creator1.id, role: "creator", amount: "776700", status: "paid", paidAt: new Date("2024-04-01"), memo: "Q1 정산" },
    { userId: linker1.id, role: "linker", amount: "1269145", status: "paid", paidAt: new Date("2024-03-15"), memo: "3월 정산 완료" },
  ]);

  await db.insert(activitiesTable).values([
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

  console.log(`✓ Users: ${users.length}`);
  console.log(`✓ Creators: ${creators.length}`);
  console.log(`✓ Products: ${products.length}`);
  console.log(`✓ Deals: ${deals.length}`);
  console.log("✓ Settlements & Activities seeded");
  console.log("Done!");
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
