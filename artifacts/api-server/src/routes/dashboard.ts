import { Router } from "express";
import { db, usersTable, productsTable, dealsTable, settlementsTable, creatorsTable } from "@workspace/db";
import { eq, and, sql, gte } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

const thisMonthStart = () => {
  const d = new Date();
  d.setDate(1); d.setHours(0, 0, 0, 0);
  return d;
};

router.get("/dashboard/admin", requireAuth, requireRole("admin"), async (req, res) => {
  const [counts] = await db.select({
    totalLinkers: sql<number>`count(*) filter (where ${usersTable.role} = 'linker')`,
    totalCreators: sql<number>`count(*) filter (where ${usersTable.role} = 'creator')`,
    totalBrands: sql<number>`count(*) filter (where ${usersTable.role} = 'brand')`,
  }).from(usersTable);

  const [productCounts] = await db.select({
    totalProducts: sql<number>`count(*)`,
    pendingProductsCount: sql<number>`count(*) filter (where ${productsTable.status} = 'pending')`,
  }).from(productsTable);

  const [dealStats] = await db.select({
    activeDeals: sql<number>`count(*) filter (where ${dealsTable.status} = 'in_progress')`,
    monthlyRevenue: sql<number>`coalesce(sum(${dealsTable.revenue}) filter (where ${dealsTable.createdAt} >= ${thisMonthStart()}), 0)`,
    monthlyCommission: sql<number>`coalesce(sum(${dealsTable.linkerCommission} + ${dealsTable.creatorCommission}) filter (where ${dealsTable.createdAt} >= ${thisMonthStart()}), 0)`,
  }).from(dealsTable);

  const [settlementStats] = await db.select({
    pendingSettlementAmount: sql<number>`coalesce(sum(${settlementsTable.amount}) filter (where ${settlementsTable.status} = 'pending'), 0)`,
    pendingSettlementsCount: sql<number>`count(*) filter (where ${settlementsTable.status} = 'pending')`,
  }).from(settlementsTable);

  res.json({
    totalLinkers: Number(counts?.totalLinkers ?? 0),
    totalCreators: Number(counts?.totalCreators ?? 0),
    totalBrands: Number(counts?.totalBrands ?? 0),
    totalProducts: Number(productCounts?.totalProducts ?? 0),
    activeDeals: Number(dealStats?.activeDeals ?? 0),
    monthlyRevenue: Number(dealStats?.monthlyRevenue ?? 0),
    monthlyCommission: Number(dealStats?.monthlyCommission ?? 0),
    pendingSettlementAmount: Number(settlementStats?.pendingSettlementAmount ?? 0),
    pendingProductsCount: Number(productCounts?.pendingProductsCount ?? 0),
    pendingSettlementsCount: Number(settlementStats?.pendingSettlementsCount ?? 0),
  });
});

router.get("/dashboard/linker", requireAuth, requireRole("linker"), async (req, res) => {
  const uid = req.auth!.userId;

  const [dealStats] = await db.select({
    activeDeals: sql<number>`count(*) filter (where ${dealsTable.status} = 'in_progress')`,
    pendingProposals: sql<number>`count(*) filter (where ${dealsTable.status} = 'proposed')`,
    monthlyCommission: sql<number>`coalesce(sum(${dealsTable.linkerCommission}) filter (where ${dealsTable.createdAt} >= ${thisMonthStart()}), 0)`,
    totalCommission: sql<number>`coalesce(sum(${dealsTable.linkerCommission}), 0)`,
  }).from(dealsTable).where(eq(dealsTable.linkerId, uid));

  const [creatorCount] = await db.select({ myCreators: sql<number>`count(*)` }).from(creatorsTable).where(eq(creatorsTable.linkerId, uid));

  const [settleStats] = await db.select({
    settleableAmount: sql<number>`coalesce(sum(${settlementsTable.amount}) filter (where ${settlementsTable.status} = 'paid'), 0)`,
  }).from(settlementsTable).where(eq(settlementsTable.userId, uid));

  res.json({
    myCreators: Number(creatorCount?.myCreators ?? 0),
    activeDeals: Number(dealStats?.activeDeals ?? 0),
    monthlyCommission: Number(dealStats?.monthlyCommission ?? 0),
    totalCommission: Number(dealStats?.totalCommission ?? 0),
    pendingProposals: Number(dealStats?.pendingProposals ?? 0),
    settleableAmount: Number(settleStats?.settleableAmount ?? 0),
  });
});

router.get("/dashboard/creator", requireAuth, requireRole("creator"), async (req, res) => {
  const uid = req.auth!.userId;
  const [creator] = await db.select({ id: creatorsTable.id }).from(creatorsTable).where(eq(creatorsTable.userId, uid));
  if (!creator) { res.json({ receivedOffers: 0, activeCampaigns: 0, monthlyEarnings: 0, totalEarnings: 0, totalClicks: 0, totalSales: 0 }); return; }

  const [stats] = await db.select({
    receivedOffers: sql<number>`count(*) filter (where ${dealsTable.status} = 'proposed')`,
    activeCampaigns: sql<number>`count(*) filter (where ${dealsTable.status} = 'in_progress')`,
    monthlyEarnings: sql<number>`coalesce(sum(${dealsTable.creatorCommission}) filter (where ${dealsTable.createdAt} >= ${thisMonthStart()}), 0)`,
    totalEarnings: sql<number>`coalesce(sum(${dealsTable.creatorCommission}), 0)`,
    totalClicks: sql<number>`coalesce(sum(${dealsTable.clicks}), 0)`,
    totalSales: sql<number>`coalesce(sum(${dealsTable.salesCount}), 0)`,
  }).from(dealsTable).where(eq(dealsTable.creatorId, creator.id));

  res.json({
    receivedOffers: Number(stats?.receivedOffers ?? 0),
    activeCampaigns: Number(stats?.activeCampaigns ?? 0),
    monthlyEarnings: Number(stats?.monthlyEarnings ?? 0),
    totalEarnings: Number(stats?.totalEarnings ?? 0),
    totalClicks: Number(stats?.totalClicks ?? 0),
    totalSales: Number(stats?.totalSales ?? 0),
  });
});

router.get("/dashboard/brand", requireAuth, requireRole("brand"), async (req, res) => {
  const uid = req.auth!.userId;

  const [productStats] = await db.select({
    totalProducts: sql<number>`count(*)`,
  }).from(productsTable).where(eq(productsTable.brandId, uid));

  const [dealStats] = await db.select({
    activeDeals: sql<number>`count(*) filter (where ${dealsTable.status} = 'in_progress')`,
    monthlySales: sql<number>`coalesce(sum(${dealsTable.revenue}) filter (where ${dealsTable.createdAt} >= ${thisMonthStart()}), 0)`,
    totalCommission: sql<number>`coalesce(sum(${dealsTable.linkerCommission} + ${dealsTable.creatorCommission}), 0)`,
    activeCreators: sql<number>`count(distinct ${dealsTable.creatorId}) filter (where ${dealsTable.status} = 'in_progress')`,
    totalClicks: sql<number>`coalesce(sum(${dealsTable.clicks}), 0)`,
    totalSalesCount: sql<number>`coalesce(sum(${dealsTable.salesCount}), 0)`,
  }).from(dealsTable).where(eq(dealsTable.brandId, uid));

  const totalClicks = Number(dealStats?.totalClicks ?? 0);
  const totalSalesCount = Number(dealStats?.totalSalesCount ?? 0);
  const conversionRate = totalClicks > 0 ? Number(((totalSalesCount / totalClicks) * 100).toFixed(1)) : 0;

  res.json({
    totalProducts: Number(productStats?.totalProducts ?? 0),
    activeDeals: Number(dealStats?.activeDeals ?? 0),
    monthlySales: Number(dealStats?.monthlySales ?? 0),
    totalCommission: Number(dealStats?.totalCommission ?? 0),
    activeCreators: Number(dealStats?.activeCreators ?? 0),
    conversionRate,
  });
});

export default router;
