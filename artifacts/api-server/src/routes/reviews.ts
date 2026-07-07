import { Router } from "express";
import { db, reviewsTable, productsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router = Router();

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function mapReview(r: Record<string, unknown>) {
  const createdAt = r["createdAt"];
  return {
    ...r,
    createdAt: createdAt instanceof Date ? createdAt.toISOString() : createdAt,
  };
}

router.get("/products/:id/reviews", async (req, res) => {
  const productId = String(req.params["id"]);
  if (!UUID_RE.test(productId)) {
    res.json([]);
    return;
  }
  const rows = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, productId))
    .orderBy(desc(reviewsTable.createdAt));
  res.json(rows.map((r) => mapReview(r as Record<string, unknown>)));
});

router.post("/reviews", requireAuth, async (req, res) => {
  const body = req.body as { productId?: string; rating?: number; comment?: string };

  if (!body.productId || typeof body.productId !== "string" || !UUID_RE.test(body.productId)) {
    res.status(400).json({ message: "상품 정보가 올바르지 않습니다." });
    return;
  }
  if (!Number.isInteger(body.rating) || (body.rating as number) < 1 || (body.rating as number) > 5) {
    res.status(400).json({ message: "별점은 1~5점 사이로 선택해 주세요." });
    return;
  }
  if (!body.comment || !body.comment.trim()) {
    res.status(400).json({ message: "후기 내용을 입력해 주세요." });
    return;
  }

  const [product] = await db
    .select({ id: productsTable.id })
    .from(productsTable)
    .where(eq(productsTable.id, body.productId));
  if (!product) {
    res.status(404).json({ message: "존재하지 않는 상품입니다." });
    return;
  }

  const [user] = await db
    .select({ name: usersTable.name })
    .from(usersTable)
    .where(eq(usersTable.id, req.auth!.userId));

  const [review] = await db
    .insert(reviewsTable)
    .values({
      productId: body.productId,
      userId: req.auth!.userId,
      authorName: user?.name ?? "익명",
      rating: body.rating!,
      comment: body.comment.trim(),
    })
    .returning();

  res.status(201).json(mapReview(review as Record<string, unknown>));
});

export default router;
