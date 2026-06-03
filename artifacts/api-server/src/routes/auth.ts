import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, signToken } from "../middleware/auth";

const router = Router();

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ message: "이메일과 비밀번호를 입력해 주세요." });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ message: "이메일 또는 비밀번호가 올바르지 않습니다." });
    return;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ message: "이메일 또는 비밀번호가 올바르지 않습니다." });
    return;
  }
  if (user.status === "suspended") {
    res.status(403).json({ message: "정지된 계정입니다. 관리자에게 문의하세요." });
    return;
  }
  const token = signToken({ userId: user.id, role: user.role, email: user.email });
  const { passwordHash: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

router.post("/auth/signup", async (req, res) => {
  const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
  if (!name || !email || !password) {
    res.status(400).json({ message: "이름, 이메일, 비밀번호를 모두 입력해 주세요." });
    return;
  }
  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(409).json({ message: "이미 가입된 이메일입니다." });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  let user;
  try {
    [user] = await db.insert(usersTable).values({
      name,
      email,
      passwordHash,
      role: "customer",
      status: "active",
    }).returning();
  } catch (err) {
    if ((err as { code?: string }).code === "23505") {
      res.status(409).json({ message: "이미 가입된 이메일입니다." });
      return;
    }
    throw err;
  }
  const token = signToken({ userId: user.id, role: user.role, email: user.email });
  const { passwordHash: _, ...safeUser } = user;
  res.status(201).json({ token, user: safeUser });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.auth!.userId));
  if (!user) {
    res.status(404).json({ message: "사용자를 찾을 수 없습니다." });
    return;
  }
  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

export default router;
