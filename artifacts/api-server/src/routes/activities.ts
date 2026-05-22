import { Router } from "express";
import { db, activitiesTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

router.get("/activities", requireAuth, requireRole("admin"), async (req, res) => {
  const { limit = "20" } = req.query as Record<string, string | undefined>;
  const userAlias = db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).as("u");

  const rows = await db
    .select({
      id: activitiesTable.id,
      userId: activitiesTable.userId,
      userName: userAlias.name,
      type: activitiesTable.type,
      message: activitiesTable.message,
      createdAt: activitiesTable.createdAt,
    })
    .from(activitiesTable)
    .innerJoin(userAlias, eq(activitiesTable.userId, userAlias.id))
    .orderBy(desc(activitiesTable.createdAt))
    .limit(Number(limit));

  res.json(rows);
});

export default router;
