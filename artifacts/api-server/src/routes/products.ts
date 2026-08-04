import { Router } from "express";
import { db, usersTable, productsTable, dealsTable, creatorsTable } from "@workspace/db";
import { eq, and, ilike, sql, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

function num(v: unknown): number | null {
  return v === null || v === undefined ? null : Number(v);
}

function mapProduct(row: Record<string, unknown>, activeDeals: number, salesCount: number, revenue: number) {
  return {
    ...row,
    price: Number(row["price"]),
    commissionRate: Number(row["commissionRate"]),
    creatorCommissionRate: num(row["creatorCommissionRate"]),
    brandCommissionRate: num(row["brandCommissionRate"]),
    activeDeals,
    salesCount,
    revenue,
  };
}

function productSelection() {
  const brandAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("brand");
  const linkerAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("linker");
  const creatorUserAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("creator_user");
  return { brandAlias, linkerAlias, creatorUserAlias };
}

router.get("/products", async (req, res) => {
  const { category, status, brandId, registeredById, linkerId, creatorId, search } = req.query as Record<string, string | undefined>;
  const conditions = [];
  if (category) conditions.push(eq(productsTable.category, category));
  if (status) conditions.push(eq(productsTable.status, status as "draft" | "pending" | "active" | "paused" | "rejected"));
  if (brandId) conditions.push(eq(productsTable.brandId, brandId));
  if (registeredById) conditions.push(eq(productsTable.registeredById, registeredById));
  if (linkerId) conditions.push(eq(productsTable.linkerId, linkerId));
  if (creatorId) conditions.push(eq(productsTable.creatorId, creatorId));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));

  const { brandAlias, linkerAlias, creatorUserAlias } = productSelection();

  const rows = await db
    .select({
      id: productsTable.id,
      brandId: productsTable.brandId,
      brandName: brandAlias.name,
      registeredById: productsTable.registeredById,
      registeredByRole: productsTable.registeredByRole,
      linkerId: productsTable.linkerId,
      linkerName: linkerAlias.name,
      creatorId: productsTable.creatorId,
      creatorName: creatorUserAlias.name,
      creatorCommissionRate: productsTable.creatorCommissionRate,
      brandCommissionRate: productsTable.brandCommissionRate,
      name: productsTable.name,
      imageUrl: productsTable.imageUrl,
      images: productsTable.images,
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
    .leftJoin(brandAlias, eq(productsTable.brandId, brandAlias.id))
    .leftJoin(linkerAlias, eq(productsTable.linkerId, linkerAlias.id))
    .leftJoin(creatorsTable, eq(productsTable.creatorId, creatorsTable.id))
    .leftJoin(creatorUserAlias, eq(creatorsTable.userId, creatorUserAlias.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(productsTable.createdAt), desc(productsTable.id));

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

router.post("/products", requireAuth, requireRole("linker", "brand", "creator", "admin"), async (req, res) => {
  const body = req.body as {
    name?: string; category?: string; price?: number; commissionRate?: number;
    description?: string; imageUrl?: string; targetCustomer?: string;
    sellingPoints?: string[]; caution?: string; stockStatus?: string; salesLink?: string;
    brandId?: string; linkerId?: string; creatorId?: string;
    creatorCommissionRate?: number; brandCommissionRate?: number;
  };

  if (!body.name || !body.category || body.price === undefined || body.commissionRate === undefined || !body.description) {
    res.status(400).json({ message: "필수 항목(상품명, 카테고리, 판매가, 커미션율, 설명)을 모두 입력해 주세요." });
    return;
  }
  if (Number(body.price) < 0 || Number(body.commissionRate) < 0) {
    res.status(400).json({ message: "판매가와 커미션율은 0 이상이어야 합니다." });
    return;
  }

  const role = req.auth!.role as "linker" | "brand" | "creator" | "admin";
  const userId = req.auth!.userId;

  // A linker must designate both a brand and a creator and enter each one's commission rate.
  if (role === "linker") {
    if (!body.brandId || !body.creatorId || body.brandCommissionRate === undefined || body.creatorCommissionRate === undefined) {
      res.status(400).json({ message: "링커는 브랜드 파트너와 크리에이터를 지정하고 각각의 커미션율을 입력해야 합니다." });
      return;
    }
    if (Number(body.brandCommissionRate) < 0 || Number(body.creatorCommissionRate) < 0) {
      res.status(400).json({ message: "정산 커미션율은 0 이상이어야 합니다." });
      return;
    }
  }

  // brand designation: a brand registers its own product; others may designate a brand.
  const brandId = role === "brand" ? userId : (body.brandId ?? null);
  // linker designation: a linker is its own linker; others may designate one.
  const linkerId = role === "linker" ? userId : (body.linkerId ?? null);

  // Validate designated brand is actually a brand-role user.
  if (brandId) {
    const [brand] = await db.select({ role: usersTable.role }).from(usersTable).where(eq(usersTable.id, brandId));
    if (!brand || brand.role !== "brand") {
      res.status(400).json({ message: "지정한 브랜드 파트너를 찾을 수 없습니다." });
      return;
    }
  }
  // Validate designated linker (when supplied by a non-linker role) is actually a linker-role user.
  if (linkerId && role !== "linker") {
    const [linker] = await db.select({ role: usersTable.role }).from(usersTable).where(eq(usersTable.id, linkerId));
    if (!linker || linker.role !== "linker") {
      res.status(400).json({ message: "지정한 링커를 찾을 수 없습니다." });
      return;
    }
  }
  // Validate designated creator exists.
  let creatorId = body.creatorId ?? null;
  if (role === "creator") {
    const [ownCreator] = await db.select({ id: creatorsTable.id }).from(creatorsTable).where(eq(creatorsTable.userId, userId));
    creatorId = ownCreator?.id ?? body.creatorId ?? null;
  }
  if (creatorId) {
    const [creator] = await db.select({ id: creatorsTable.id }).from(creatorsTable).where(eq(creatorsTable.id, creatorId));
    if (!creator) {
      res.status(400).json({ message: "지정한 크리에이터를 찾을 수 없습니다." });
      return;
    }
  }

  const [product] = await db.insert(productsTable).values({
    brandId,
    registeredById: userId,
    registeredByRole: role,
    linkerId,
    creatorId,
    name: body.name,
    category: body.category,
    price: String(body.price),
    commissionRate: String(body.commissionRate),
    creatorCommissionRate: body.creatorCommissionRate !== undefined ? String(body.creatorCommissionRate) : null,
    brandCommissionRate: body.brandCommissionRate !== undefined ? String(body.brandCommissionRate) : null,
    description: body.description,
    imageUrl: body.imageUrl ?? null,
    targetCustomer: body.targetCustomer ?? null,
    sellingPoints: body.sellingPoints ?? [],
    caution: body.caution ?? null,
    stockStatus: (body.stockStatus as "in_stock" | "low_stock" | "out_of_stock") ?? "in_stock",
    salesLink: body.salesLink ?? null,
    status: "pending",
  }).returning();

  const enriched = await getProductById(product.id);
  res.status(201).json(enriched ?? mapProduct(product as Record<string, unknown>, 0, 0, 0));
});

async function getProductById(id: string) {
  const { brandAlias, linkerAlias, creatorUserAlias } = productSelection();
  const [row] = await db
    .select({
      id: productsTable.id,
      brandId: productsTable.brandId,
      brandName: brandAlias.name,
      registeredById: productsTable.registeredById,
      registeredByRole: productsTable.registeredByRole,
      linkerId: productsTable.linkerId,
      linkerName: linkerAlias.name,
      creatorId: productsTable.creatorId,
      creatorName: creatorUserAlias.name,
      creatorCommissionRate: productsTable.creatorCommissionRate,
      brandCommissionRate: productsTable.brandCommissionRate,
      name: productsTable.name,
      imageUrl: productsTable.imageUrl,
      images: productsTable.images,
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
    .leftJoin(brandAlias, eq(productsTable.brandId, brandAlias.id))
    .leftJoin(linkerAlias, eq(productsTable.linkerId, linkerAlias.id))
    .leftJoin(creatorsTable, eq(productsTable.creatorId, creatorsTable.id))
    .leftJoin(creatorUserAlias, eq(creatorsTable.userId, creatorUserAlias.id))
    .where(eq(productsTable.id, id));

  if (!row) return null;

  const [stats] = await db.select({
    activeDeals: sql<number>`count(*) filter (where ${dealsTable.status} = 'in_progress')`,
    salesCount: sql<number>`coalesce(sum(${dealsTable.salesCount}), 0)`,
    revenue: sql<number>`coalesce(sum(${dealsTable.revenue}), 0)`,
  }).from(dealsTable).where(eq(dealsTable.productId, id));

  return mapProduct(row as Record<string, unknown>, Number(stats?.activeDeals ?? 0), Number(stats?.salesCount ?? 0), Number(stats?.revenue ?? 0));
}

router.get("/products/:id", async (req, res) => {
  const product = await getProductById(String(req.params["id"]));
  if (!product) { res.status(404).json({ message: "상품을 찾을 수 없습니다." }); return; }
  res.json(product);
});

router.patch("/products/:id", requireAuth, requireRole("linker", "brand", "creator", "admin"), async (req, res) => {
  const body = req.body as Partial<{
    name: string; category: string; price: number; commissionRate: number;
    description: string; imageUrl: string; targetCustomer: string;
    sellingPoints: string[]; caution: string; stockStatus: string; salesLink: string;
    creatorCommissionRate: number; brandCommissionRate: number;
  }>;

  // Object-level authorization: only the registrant or an admin may edit a product.
  const [existing] = await db.select({ registeredById: productsTable.registeredById })
    .from(productsTable).where(eq(productsTable.id, String(req.params["id"])));
  if (!existing) { res.status(404).json({ message: "상품을 찾을 수 없습니다." }); return; }
  if (req.auth!.role !== "admin" && existing.registeredById !== req.auth!.userId) {
    res.status(403).json({ message: "이 상품을 수정할 권한이 없습니다." });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates["name"] = body.name;
  if (body.category !== undefined) updates["category"] = body.category;
  if (body.price !== undefined) updates["price"] = String(body.price);
  if (body.commissionRate !== undefined) updates["commissionRate"] = String(body.commissionRate);
  if (body.creatorCommissionRate !== undefined) updates["creatorCommissionRate"] = String(body.creatorCommissionRate);
  if (body.brandCommissionRate !== undefined) updates["brandCommissionRate"] = String(body.brandCommissionRate);
  if (body.description !== undefined) updates["description"] = body.description;
  if (body.imageUrl !== undefined) updates["imageUrl"] = body.imageUrl;
  if (body.targetCustomer !== undefined) updates["targetCustomer"] = body.targetCustomer;
  if (body.sellingPoints !== undefined) updates["sellingPoints"] = body.sellingPoints;
  if (body.caution !== undefined) updates["caution"] = body.caution;
  if (body.stockStatus !== undefined) updates["stockStatus"] = body.stockStatus;
  if (body.salesLink !== undefined) updates["salesLink"] = body.salesLink;

  const [updated] = await db.update(productsTable).set(updates).where(eq(productsTable.id, String(req.params["id"]))).returning();
  if (!updated) { res.status(404).json({ message: "상품을 찾을 수 없습니다." }); return; }
  const enriched = await getProductById(updated.id);
  res.json(enriched ?? mapProduct(updated as Record<string, unknown>, 0, 0, 0));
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
  const enriched = await getProductById(updated.id);
  res.json(enriched ?? mapProduct(updated as Record<string, unknown>, 0, 0, 0));
});

export default router;
