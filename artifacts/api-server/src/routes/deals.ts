import { Router } from "express";
import { db, usersTable, productsTable, dealsTable, creatorsTable, activitiesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router = Router();

async function getDealById(id: string) {
  const brandAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("brand");
  const linkerAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("linker");
  const creatorUserAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("creator_user");

  const [row] = await db
    .select({
      id: dealsTable.id,
      productId: dealsTable.productId,
      productName: productsTable.name,
      brandId: dealsTable.brandId,
      brandName: brandAlias.name,
      linkerId: dealsTable.linkerId,
      linkerName: linkerAlias.name,
      creatorId: dealsTable.creatorId,
      creatorName: creatorUserAlias.name,
      status: dealsTable.status,
      proposalMessage: dealsTable.proposalMessage,
      trackingLink: dealsTable.trackingLink,
      discountCode: dealsTable.discountCode,
      clicks: dealsTable.clicks,
      salesCount: dealsTable.salesCount,
      revenue: dealsTable.revenue,
      linkerCommission: dealsTable.linkerCommission,
      creatorCommission: dealsTable.creatorCommission,
      createdAt: dealsTable.createdAt,
      updatedAt: dealsTable.updatedAt,
    })
    .from(dealsTable)
    .innerJoin(productsTable, eq(dealsTable.productId, productsTable.id))
    .innerJoin(brandAlias, eq(dealsTable.brandId, brandAlias.id))
    .innerJoin(linkerAlias, eq(dealsTable.linkerId, linkerAlias.id))
    .innerJoin(creatorsTable, eq(dealsTable.creatorId, creatorsTable.id))
    .innerJoin(creatorUserAlias, eq(creatorsTable.userId, creatorUserAlias.id))
    .where(eq(dealsTable.id, id));

  if (!row) return null;
  return {
    ...row,
    revenue: Number(row.revenue),
    linkerCommission: Number(row.linkerCommission),
    creatorCommission: Number(row.creatorCommission),
  };
}

router.get("/deals", async (req, res) => {
  const { linkerId, creatorId, brandId, status, productId } = req.query as Record<string, string | undefined>;
  const conditions = [];
  if (linkerId) conditions.push(eq(dealsTable.linkerId, linkerId));
  if (brandId) conditions.push(eq(dealsTable.brandId, brandId));
  if (productId) conditions.push(eq(dealsTable.productId, productId));
  if (status) conditions.push(eq(dealsTable.status, status as "proposed" | "accepted" | "rejected" | "in_progress" | "completed" | "cancelled"));
  if (creatorId) conditions.push(eq(dealsTable.creatorId, creatorId));

  const brandAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("brand");
  const linkerAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("linker");
  const creatorUserAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("creator_user");

  const rows = await db
    .select({
      id: dealsTable.id,
      productId: dealsTable.productId,
      productName: productsTable.name,
      brandId: dealsTable.brandId,
      brandName: brandAlias.name,
      linkerId: dealsTable.linkerId,
      linkerName: linkerAlias.name,
      creatorId: dealsTable.creatorId,
      creatorName: creatorUserAlias.name,
      status: dealsTable.status,
      proposalMessage: dealsTable.proposalMessage,
      trackingLink: dealsTable.trackingLink,
      discountCode: dealsTable.discountCode,
      clicks: dealsTable.clicks,
      salesCount: dealsTable.salesCount,
      revenue: dealsTable.revenue,
      linkerCommission: dealsTable.linkerCommission,
      creatorCommission: dealsTable.creatorCommission,
      createdAt: dealsTable.createdAt,
      updatedAt: dealsTable.updatedAt,
    })
    .from(dealsTable)
    .innerJoin(productsTable, eq(dealsTable.productId, productsTable.id))
    .innerJoin(brandAlias, eq(dealsTable.brandId, brandAlias.id))
    .innerJoin(linkerAlias, eq(dealsTable.linkerId, linkerAlias.id))
    .innerJoin(creatorsTable, eq(dealsTable.creatorId, creatorsTable.id))
    .innerJoin(creatorUserAlias, eq(creatorsTable.userId, creatorUserAlias.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(dealsTable.updatedAt);

  res.json(rows.map(r => ({
    ...r,
    revenue: Number(r.revenue),
    linkerCommission: Number(r.linkerCommission),
    creatorCommission: Number(r.creatorCommission),
  })));
});

router.post("/deals", requireAuth, async (req, res) => {
  const body = req.body as { productId: string; creatorId: string; proposalMessage?: string; contentFormat?: string; memo?: string };
  if (!body.productId || !body.creatorId) {
    res.status(400).json({ message: "productId, creatorId는 필수입니다." }); return;
  }
  const [product] = await db.select({ brandId: productsTable.brandId }).from(productsTable).where(eq(productsTable.id, body.productId));
  if (!product) { res.status(404).json({ message: "상품을 찾을 수 없습니다." }); return; }
  if (!product.brandId) { res.status(400).json({ message: "브랜드 파트너가 지정되지 않은 상품은 딜 제안을 할 수 없습니다." }); return; }

  const trackingCode = Math.random().toString(36).slice(2, 8).toUpperCase();
  const [deal] = await db.insert(dealsTable).values({
    productId: body.productId,
    brandId: product.brandId,
    linkerId: req.auth!.userId,
    creatorId: body.creatorId,
    proposalMessage: body.proposalMessage ?? null,
    contentFormat: body.contentFormat ?? null,
    memo: body.memo ?? null,
    trackingLink: `https://sell.ink/${trackingCode}`,
    discountCode: `CODE-${trackingCode}`,
    status: "proposed",
  }).returning();

  await db.insert(activitiesTable).values({
    userId: req.auth!.userId,
    type: "deal_proposed",
    message: "새로운 딜 제안이 생성되었습니다.",
  });

  const result = await getDealById(deal.id);
  res.status(201).json(result);
});

router.get("/deals/:id/go", async (req, res) => {
  const id = String(req.params["id"]);
  const [deal] = await db
    .select({ productId: dealsTable.productId })
    .from(dealsTable)
    .where(eq(dealsTable.id, id));
  if (!deal) { res.status(404).json({ message: "딜을 찾을 수 없습니다." }); return; }

  await db
    .update(dealsTable)
    .set({ clicks: sql`${dealsTable.clicks} + 1` })
    .where(eq(dealsTable.id, id));

  res.redirect(302, `/shop/products/${deal.productId}`);
});

router.get("/deals/:id", async (req, res) => {
  const deal = await getDealById(String(req.params["id"]));
  if (!deal) { res.status(404).json({ message: "딜을 찾을 수 없습니다." }); return; }
  res.json(deal);
});

router.patch("/deals/:id/status", requireAuth, async (req, res) => {
  const { status } = req.body as { status?: string };
  const validStatuses = ["proposed", "accepted", "rejected", "in_progress", "completed", "cancelled"];
  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({ message: "유효하지 않은 상태값입니다." }); return;
  }
  const [updated] = await db.update(dealsTable)
    .set({ status: status as "proposed" | "accepted" | "rejected" | "in_progress" | "completed" | "cancelled" })
    .where(eq(dealsTable.id, String(req.params["id"])))
    .returning();
  if (!updated) { res.status(404).json({ message: "딜을 찾을 수 없습니다." }); return; }

  const activityType = status === "accepted" ? "deal_accepted" : status === "rejected" ? "deal_rejected" : null;
  if (activityType) {
    await db.insert(activitiesTable).values({
      userId: req.auth!.userId,
      type: activityType as "deal_accepted" | "deal_rejected",
      message: activityType === "deal_accepted" ? "딜 제안이 수락되었습니다." : "딜 제안이 거절되었습니다.",
    });
  }

  const result = await getDealById(String(req.params["id"]));
  res.json(result);
});

export default router;
