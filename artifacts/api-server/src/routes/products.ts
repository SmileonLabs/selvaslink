import { Router } from "express";
import { db, usersTable, productsTable, dealsTable } from "@workspace/db";
import { eq, and, ilike, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

function mapProduct(row: Record<string, unknown>, activeDeals: number, salesCount: number, revenue: number) {
  return {
    ...row,
    price: Number(row["price"]),
    commissionRate: Number(row["commissionRate"]),
    activeDeals,
    salesCount,
    revenue,
  };
}

router.get("/products", requireAuth, async (req, res) => {
  const { category, status, brandId, search } = req.query as Record<string, string | undefined>;
  const conditions = [];
  if (category) conditions.push(eq(productsTable.category, category));
  if (status) conditions.push(eq(productsTable.status, status as "draft" | "pending" | "active" | "paused" | "rejected"));
  if (brandId) conditions.push(eq(productsTable.brandId, brandId));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));

  const brandAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("brand");

  const rows = await db
    .select({
      id: productsTable.id,
      brandId: productsTable.brandId,
      brandName: brandAlias.name,
      name: productsTable.name,
      imageUrl: productsTable.imageUrl,
      category: productsTable.category,
      price: productsTable.price,
      commissionRate: productsTable.commissionRate,
      description: productsTable.description,
      targetCustomer: productsTable.targetCustomer,
      sellingPoints: productsTable.sellingPoints,
      caution: productsTable.caution,
      stockStatus: productsTable.stockStatus,
      status: productsTable.status,
      salesLink: productsTable.salesLink,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .innerJoin(brandAlias, eq(productsTable.brandId, brandAlias.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(productsTable.createdAt);

  const dealStats = await db
    .select({
      productId: dealsTable.productId,
      activeDeals: sql<number>`count(*) filter (where ${dealsTable.status} = 'in_progress')`,
      salesCount: sql<number>`coalesce(sum(${dealsTable.salesCount}), 0)`,
      revenue: sql<number>`coalesce(sum(${dealsTable.revenue}), 0)`,
    })
    .from(dealsTable)
    .groupBy(dealsTable.productId);

  const statsMap = new Map(dealStats.map(s => [s.productId, s]));

  res.json(rows.map(r => {
    const stats = statsMap.get(r.id);
    return mapProduct(r as Record<string, unknown>, Number(stats?.activeDeals ?? 0), Number(stats?.salesCount ?? 0), Number(stats?.revenue ?? 0));
  }));
});

router.post("/products", requireAuth, requireRole("brand"), async (req, res) => {
  const body = req.body as {
    name: string; category: string; price: number; commissionRate: number;
    description: string; imageUrl?: string; targetCustomer?: string;
    sellingPoints?: string[]; caution?: string; stockStatus?: string; salesLink?: string;
  };
  const [product] = await db.insert(productsTable).values({
    brandId: req.auth!.userId,
    name: body.name,
    category: body.category,
    price: String(body.price),
    commissionRate: String(body.commissionRate),
    description: body.description,
    imageUrl: body.imageUrl ?? null,
    targetCustomer: body.targetCustomer ?? null,
    sellingPoints: body.sellingPoints ?? [],
    caution: body.caution ?? null,
    stockStatus: (body.stockStatus as "in_stock" | "low_stock" | "out_of_stock") ?? "in_stock",
    salesLink: body.salesLink ?? null,
    status: "pending",
  }).returning();

  const [brand] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, req.auth!.userId));
  res.status(201).json(mapProduct({ ...product, brandName: brand?.name ?? "" } as Record<string, unknown>, 0, 0, 0));
});

router.get("/products/:id", requireAuth, async (req, res) => {
  const brandAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("brand");
  const [row] = await db
    .select({
      id: productsTable.id,
      brandId: productsTable.brandId,
      brandName: brandAlias.name,
      name: productsTable.name,
      imageUrl: productsTable.imageUrl,
      category: productsTable.category,
      price: productsTable.price,
      commissionRate: productsTable.commissionRate,
      description: productsTable.description,
      targetCustomer: productsTable.targetCustomer,
      sellingPoints: productsTable.sellingPoints,
      caution: productsTable.caution,
      stockStatus: productsTable.stockStatus,
      status: productsTable.status,
      salesLink: productsTable.salesLink,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .innerJoin(brandAlias, eq(productsTable.brandId, brandAlias.id))
    .where(eq(productsTable.id, String(req.params["id"])));

  if (!row) { res.status(404).json({ message: "상품을 찾을 수 없습니다." }); return; }

  const [stats] = await db.select({
    activeDeals: sql<number>`count(*) filter (where ${dealsTable.status} = 'in_progress')`,
    salesCount: sql<number>`coalesce(sum(${dealsTable.salesCount}), 0)`,
    revenue: sql<number>`coalesce(sum(${dealsTable.revenue}), 0)`,
  }).from(dealsTable).where(eq(dealsTable.productId, String(req.params["id"])));

  res.json(mapProduct(row as Record<string, unknown>, Number(stats?.activeDeals ?? 0), Number(stats?.salesCount ?? 0), Number(stats?.revenue ?? 0)));
});

router.patch("/products/:id", requireAuth, requireRole("brand", "admin"), async (req, res) => {
  const body = req.body as Partial<{
    name: string; category: string; price: number; commissionRate: number;
    description: string; imageUrl: string; targetCustomer: string;
    sellingPoints: string[]; caution: string; stockStatus: string; salesLink: string;
  }>;
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates["name"] = body.name;
  if (body.category !== undefined) updates["category"] = body.category;
  if (body.price !== undefined) updates["price"] = String(body.price);
  if (body.commissionRate !== undefined) updates["commissionRate"] = String(body.commissionRate);
  if (body.description !== undefined) updates["description"] = body.description;
  if (body.imageUrl !== undefined) updates["imageUrl"] = body.imageUrl;
  if (body.targetCustomer !== undefined) updates["targetCustomer"] = body.targetCustomer;
  if (body.sellingPoints !== undefined) updates["sellingPoints"] = body.sellingPoints;
  if (body.caution !== undefined) updates["caution"] = body.caution;
  if (body.stockStatus !== undefined) updates["stockStatus"] = body.stockStatus;
  if (body.salesLink !== undefined) updates["salesLink"] = body.salesLink;

  const [updated] = await db.update(productsTable).set(updates).where(eq(productsTable.id, String(req.params["id"]))).returning();
  if (!updated) { res.status(404).json({ message: "상품을 찾을 수 없습니다." }); return; }
  res.json(mapProduct(updated as Record<string, unknown>, 0, 0, 0));
});

router.patch("/products/:id/status", requireAuth, requireRole("admin"), async (req, res) => {
  const { status } = req.body as { status?: string };
  if (!status || !["draft", "pending", "active", "paused", "rejected"].includes(status)) {
    res.status(400).json({ message: "유효하지 않은 상태값입니다." }); return;
  }
  const [updated] = await db.update(productsTable)
    .set({ status: status as "draft" | "pending" | "active" | "paused" | "rejected" })
    .where(eq(productsTable.id, String(req.params["id"])))
    .returning();
  if (!updated) { res.status(404).json({ message: "상품을 찾을 수 없습니다." }); return; }
  res.json(mapProduct(updated as Record<string, unknown>, 0, 0, 0));
});

export default router;
