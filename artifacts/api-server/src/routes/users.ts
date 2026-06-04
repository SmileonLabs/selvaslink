import { Router } from "express";
import { db, usersTable, creatorsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

router.get("/users", requireAuth, requireRole("admin"), async (req, res) => {
  const { role, status } = req.query as Record<string, string | undefined>;
  const conditions = [];
  if (role) conditions.push(eq(usersTable.role, role as "admin" | "linker" | "creator" | "brand"));
  if (status) conditions.push(eq(usersTable.status, status as "active" | "pending" | "suspended"));
  const rows = await db.select({
    id: usersTable.id,
    name: usersTable.name,
    email: usersTable.email,
    role: usersTable.role,
    status: usersTable.status,
    createdAt: usersTable.createdAt,
  }).from(usersTable).where(conditions.length ? and(...conditions) : undefined).orderBy(usersTable.createdAt);
  res.json(rows);
});

router.get("/brands", requireAuth, requireRole("linker", "brand", "creator", "admin"), async (_req, res) => {
  const rows = await db.select({ id: usersTable.id, name: usersTable.name })
    .from(usersTable)
    .where(eq(usersTable.role, "brand"))
    .orderBy(usersTable.name);
  res.json(rows);
});

router.get("/users/:id", requireAuth, async (req, res) => {
  const [user] = await db.select({
    id: usersTable.id,
    name: usersTable.name,
    email: usersTable.email,
    role: usersTable.role,
    status: usersTable.status,
    createdAt: usersTable.createdAt,
  }).from(usersTable).where(eq(usersTable.id, String(req.params["id"])));
  if (!user) { res.status(404).json({ message: "사용자를 찾을 수 없습니다." }); return; }
  res.json(user);
});

router.patch("/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const { name, email } = req.body as { name?: string; email?: string };
  const updates: Record<string, unknown> = {};
  if (name) updates["name"] = name;
  if (email) updates["email"] = email;
  const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, String(req.params["id"]))).returning({
    id: usersTable.id, name: usersTable.name, email: usersTable.email,
    role: usersTable.role, status: usersTable.status, createdAt: usersTable.createdAt,
  });
  if (!updated) { res.status(404).json({ message: "사용자를 찾을 수 없습니다." }); return; }
  res.json(updated);
});

router.patch("/users/:id/status", requireAuth, requireRole("admin"), async (req, res) => {
  const { status } = req.body as { status?: string };
  if (!status || !["active", "pending", "suspended"].includes(status)) {
    res.status(400).json({ message: "유효하지 않은 상태값입니다." }); return;
  }
  const [updated] = await db.update(usersTable)
    .set({ status: status as "active" | "pending" | "suspended" })
    .where(eq(usersTable.id, String(req.params["id"])))
    .returning({
      id: usersTable.id, name: usersTable.name, email: usersTable.email,
      role: usersTable.role, status: usersTable.status, createdAt: usersTable.createdAt,
    });
  if (!updated) { res.status(404).json({ message: "사용자를 찾을 수 없습니다." }); return; }
  res.json(updated);
});

router.get("/creators", async (req, res) => {
  const { linkerId } = req.query as Record<string, string | undefined>;

  const linkerAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("linker");
  const creatorUserAlias = db.select({ id: usersTable.id, name: usersTable.name, status: usersTable.status }).from(usersTable).as("creator_user");

  const conditions = [];
  if (linkerId) conditions.push(eq(creatorsTable.linkerId, linkerId));

  const rows = await db
    .select({
      id: creatorsTable.id,
      userId: creatorsTable.userId,
      name: creatorUserAlias.name,
      channelName: creatorsTable.channelName,
      platform: creatorsTable.platform,
      profileUrl: creatorsTable.profileUrl,
      avatarUrl: creatorsTable.avatarUrl,
      followers: creatorsTable.followers,
      category: creatorsTable.category,
      linkerId: creatorsTable.linkerId,
      linkerName: linkerAlias.name,
      totalCampaigns: creatorsTable.totalCampaigns,
      totalRevenue: creatorsTable.totalRevenue,
      activeDeals: sql<number>`0`,
      status: creatorUserAlias.status,
    })
    .from(creatorsTable)
    .leftJoin(linkerAlias, eq(creatorsTable.linkerId, linkerAlias.id))
    .innerJoin(creatorUserAlias, eq(creatorsTable.userId, creatorUserAlias.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(creatorsTable.createdAt);

  res.json(rows.map(r => ({
    ...r,
    totalRevenue: Number(r.totalRevenue),
  })));
});

router.get("/creators/:id", async (req, res) => {
  const linkerAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("linker");
  const creatorUserAlias = db.select({ id: usersTable.id, name: usersTable.name, status: usersTable.status }).from(usersTable).as("creator_user");

  const [row] = await db
    .select({
      id: creatorsTable.id,
      userId: creatorsTable.userId,
      name: creatorUserAlias.name,
      channelName: creatorsTable.channelName,
      platform: creatorsTable.platform,
      profileUrl: creatorsTable.profileUrl,
      avatarUrl: creatorsTable.avatarUrl,
      followers: creatorsTable.followers,
      category: creatorsTable.category,
      linkerId: creatorsTable.linkerId,
      linkerName: linkerAlias.name,
      totalCampaigns: creatorsTable.totalCampaigns,
      totalRevenue: creatorsTable.totalRevenue,
      activeDeals: sql<number>`0`,
      status: creatorUserAlias.status,
    })
    .from(creatorsTable)
    .leftJoin(linkerAlias, eq(creatorsTable.linkerId, linkerAlias.id))
    .innerJoin(creatorUserAlias, eq(creatorsTable.userId, creatorUserAlias.id))
    .where(eq(creatorsTable.id, String(req.params["id"])));

  if (!row) { res.status(404).json({ message: "크리에이터를 찾을 수 없습니다." }); return; }
  res.json({ ...row, totalRevenue: Number(row.totalRevenue) });
});

export default router;
