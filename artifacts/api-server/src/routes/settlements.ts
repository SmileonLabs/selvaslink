import { Router } from "express";
import { db, usersTable, settlementsTable, activitiesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

async function formatSettlement(s: typeof settlementsTable.$inferSelect & { userName?: string | null }) {
  return {
    id: s.id,
    userId: s.userId,
    userName: s.userName ?? "",
    role: s.role,
    amount: Number(s.amount),
    status: s.status,
    requestedAt: s.requestedAt,
    paidAt: s.paidAt ?? null,
    memo: s.memo ?? null,
  };
}

router.get("/settlements", requireAuth, async (req, res) => {
  const { status, userId, role } = req.query as Record<string, string | undefined>;
  const conditions = [];

  if (req.auth!.role !== "admin") {
    conditions.push(eq(settlementsTable.userId, req.auth!.userId));
  } else if (userId) {
    conditions.push(eq(settlementsTable.userId, userId));
  }
  if (status) conditions.push(eq(settlementsTable.status, status as "pending" | "approved" | "paid" | "rejected"));
  if (role) conditions.push(eq(settlementsTable.role, role as "linker" | "creator" | "brand"));

  const userAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("u");

  const rows = await db
    .select({
      id: settlementsTable.id,
      userId: settlementsTable.userId,
      userName: userAlias.name,
      role: settlementsTable.role,
      amount: settlementsTable.amount,
      status: settlementsTable.status,
      requestedAt: settlementsTable.requestedAt,
      paidAt: settlementsTable.paidAt,
      memo: settlementsTable.memo,
    })
    .from(settlementsTable)
    .innerJoin(userAlias, eq(settlementsTable.userId, userAlias.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(settlementsTable.requestedAt);

  res.json(rows.map(r => ({ ...r, amount: Number(r.amount) })));
});

router.post("/settlements", requireAuth, async (req, res) => {
  const { amount, memo } = req.body as { amount?: number; memo?: string };
  if (!amount || amount <= 0) {
    res.status(400).json({ message: "유효한 정산 금액을 입력해 주세요." }); return;
  }
  const user = req.auth!;
  if (user.role === "admin") {
    res.status(400).json({ message: "관리자는 정산을 신청할 수 없습니다." }); return;
  }

  const [settlement] = await db.insert(settlementsTable).values({
    userId: user.userId,
    role: user.role as "linker" | "creator" | "brand",
    amount: String(amount),
    memo: memo ?? null,
    status: "pending",
  }).returning();

  await db.insert(activitiesTable).values({
    userId: user.userId,
    type: "settlement_requested",
    message: `정산 신청이 접수되었습니다. (₩${amount.toLocaleString()})`,
  });

  const [u] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, user.userId));
  res.status(201).json(await formatSettlement({ ...settlement, userName: u?.name ?? "" }));
});

router.patch("/settlements/:id/status", requireAuth, requireRole("admin"), async (req, res) => {
  const { status, memo } = req.body as { status?: string; memo?: string };
  const validStatuses = ["pending", "approved", "paid", "rejected"];
  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({ message: "유효하지 않은 상태값입니다." }); return;
  }
  const updates: Record<string, unknown> = {
    status,
    ...(memo !== undefined ? { memo } : {}),
    ...(status === "paid" ? { paidAt: new Date() } : {}),
  };
  const [updated] = await db.update(settlementsTable).set(updates).where(eq(settlementsTable.id, String(req.params["id"]))).returning();
  if (!updated) { res.status(404).json({ message: "정산 내역을 찾을 수 없습니다." }); return; }

  if (status === "paid") {
    await db.insert(activitiesTable).values({
      userId: updated.userId,
      type: "settlement_paid",
      message: `정산이 완료되었습니다. (₩${Number(updated.amount).toLocaleString()})`,
    });
  }

  const [u] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.userId));
  res.json(await formatSettlement({ ...updated, userName: u?.name ?? "" }));
});

export default router;
