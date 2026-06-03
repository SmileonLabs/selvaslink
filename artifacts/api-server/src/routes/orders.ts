import { Router } from "express";
import { db, ordersTable, orderItemsTable, productsTable, usersTable } from "@workspace/db";
import { eq, and, inArray, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

function generateOrderNumber(): string {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(Math.random() * 1_000_000).toString().padStart(6, "0");
  return `SL${ymd}${rand}`;
}

function mapOrder(
  order: Record<string, unknown>,
  items: Record<string, unknown>[],
  user?: { name: string; email: string } | null,
) {
  return {
    ...order,
    totalAmount: Number(order["totalAmount"]),
    userName: user?.name ?? null,
    userEmail: user?.email ?? null,
    items: items.map(it => ({ ...it, price: Number(it["price"]) })),
  };
}

router.post("/orders", requireAuth, async (req, res) => {
  const body = req.body as {
    recipientName?: string;
    phone?: string;
    address?: string;
    addressDetail?: string;
    memo?: string;
    depositorName?: string;
    items?: { productId: string; quantity: number }[];
  };

  if (!body.recipientName || !body.phone || !body.address) {
    res.status(400).json({ message: "수령인, 연락처, 주소를 모두 입력해 주세요." });
    return;
  }
  if (!body.depositorName || !body.depositorName.trim()) {
    res.status(400).json({ message: "입금자명을 입력해 주세요." });
    return;
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    res.status(400).json({ message: "주문할 상품이 없습니다." });
    return;
  }
  for (const item of body.items) {
    if (!item || typeof item.productId !== "string" || !item.productId) {
      res.status(400).json({ message: "주문 상품 정보가 올바르지 않습니다." });
      return;
    }
  }

  const productIds = body.items.map(i => i.productId);
  const products = await db.select().from(productsTable).where(inArray(productsTable.id, productIds));
  const productMap = new Map(products.map(p => [p.id, p]));

  for (const item of body.items) {
    if (!productMap.has(item.productId)) {
      res.status(400).json({ message: "존재하지 않는 상품이 포함되어 있습니다." });
      return;
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      res.status(400).json({ message: "수량이 올바르지 않습니다." });
      return;
    }
  }

  const totalAmount = Math.round(body.items.reduce((sum, item) => {
    const product = productMap.get(item.productId)!;
    return sum + Number(product.price) * item.quantity * 100;
  }, 0)) / 100;

  const result = await db.transaction(async (tx) => {
    const [order] = await tx.insert(ordersTable).values({
      orderNumber: generateOrderNumber(),
      userId: req.auth!.userId,
      recipientName: body.recipientName!,
      phone: body.phone!,
      address: body.address!,
      addressDetail: body.addressDetail ?? null,
      memo: body.memo ?? null,
      depositorName: body.depositorName!.trim(),
      totalAmount: String(totalAmount),
      status: "pending_payment",
      paymentMethod: "bank_transfer",
    }).returning();

    const itemRows = await tx.insert(orderItemsTable).values(
      body.items!.map(item => {
        const product = productMap.get(item.productId)!;
        return {
          orderId: order.id,
          productId: product.id,
          productName: product.name,
          brandName: null,
          imageUrl: product.imageUrl ?? null,
          price: String(product.price),
          quantity: item.quantity,
        };
      })
    ).returning();

    return { order, itemRows };
  });

  res.status(201).json(mapOrder(result.order as Record<string, unknown>, result.itemRows as Record<string, unknown>[]));
});

router.get("/orders", requireAuth, async (req, res) => {
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.userId, req.auth!.userId))
    .orderBy(desc(ordersTable.createdAt));

  if (orders.length === 0) {
    res.json([]);
    return;
  }

  const orderIds = orders.map(o => o.id);
  const items = await db.select().from(orderItemsTable).where(inArray(orderItemsTable.orderId, orderIds));
  const itemsByOrder = new Map<string, Record<string, unknown>[]>();
  for (const it of items) {
    const list = itemsByOrder.get(it.orderId) ?? [];
    list.push(it as Record<string, unknown>);
    itemsByOrder.set(it.orderId, list);
  }

  res.json(orders.map(o => mapOrder(o as Record<string, unknown>, itemsByOrder.get(o.id) ?? [])));
});

router.get("/orders/:id", requireAuth, async (req, res) => {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, String(req.params["id"])));
  if (!order || order.userId !== req.auth!.userId) {
    res.status(404).json({ message: "주문을 찾을 수 없습니다." });
    return;
  }
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  res.json(mapOrder(order as Record<string, unknown>, items as Record<string, unknown>[]));
});

router.get("/admin/orders", requireAuth, requireRole("admin"), async (req, res) => {
  const status = typeof req.query["status"] === "string" ? req.query["status"] : undefined;

  const rows = await db
    .select({ order: ordersTable, userName: usersTable.name, userEmail: usersTable.email })
    .from(ordersTable)
    .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
    .where(status ? eq(ordersTable.status, status as typeof ordersTable.status.enumValues[number]) : undefined)
    .orderBy(desc(ordersTable.createdAt));

  if (rows.length === 0) {
    res.json([]);
    return;
  }

  const orderIds = rows.map(r => r.order.id);
  const items = await db.select().from(orderItemsTable).where(inArray(orderItemsTable.orderId, orderIds));
  const itemsByOrder = new Map<string, Record<string, unknown>[]>();
  for (const it of items) {
    const list = itemsByOrder.get(it.orderId) ?? [];
    list.push(it as Record<string, unknown>);
    itemsByOrder.set(it.orderId, list);
  }

  res.json(rows.map(r => mapOrder(
    r.order as Record<string, unknown>,
    itemsByOrder.get(r.order.id) ?? [],
    r.userName ? { name: r.userName, email: r.userEmail ?? "" } : null,
  )));
});

router.post("/orders/:id/confirm-payment", requireAuth, requireRole("admin"), async (req, res) => {
  const id = String(req.params["id"]);
  // Atomic guard: only flip pending_payment -> paid. Conditional WHERE prevents
  // concurrent confirm/cancel requests from both succeeding (deterministic transition).
  const [updated] = await db.update(ordersTable)
    .set({ status: "paid", paidAt: new Date() })
    .where(and(eq(ordersTable.id, id), eq(ordersTable.status, "pending_payment")))
    .returning();
  if (!updated) {
    const [exists] = await db.select({ id: ordersTable.id }).from(ordersTable).where(eq(ordersTable.id, id));
    res.status(exists ? 409 : 404).json({
      message: exists ? "입금 대기 상태의 주문만 입금 확인할 수 있습니다." : "주문을 찾을 수 없습니다.",
    });
    return;
  }
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, id));
  res.json(mapOrder(updated as Record<string, unknown>, items as Record<string, unknown>[]));
});

router.post("/orders/:id/cancel", requireAuth, requireRole("admin"), async (req, res) => {
  const id = String(req.params["id"]);
  // Enforce the legal transition server-side: only orders that have not yet been
  // shipped (pending_payment or paid) may be cancelled. Atomic conditional update.
  const [updated] = await db.update(ordersTable)
    .set({ status: "cancelled" })
    .where(and(eq(ordersTable.id, id), inArray(ordersTable.status, ["pending_payment", "paid"])))
    .returning();
  if (!updated) {
    const [exists] = await db.select({ id: ordersTable.id }).from(ordersTable).where(eq(ordersTable.id, id));
    res.status(exists ? 409 : 404).json({
      message: exists ? "입금 대기 또는 결제 완료 상태의 주문만 취소할 수 있습니다." : "주문을 찾을 수 없습니다.",
    });
    return;
  }
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, id));
  res.json(mapOrder(updated as Record<string, unknown>, items as Record<string, unknown>[]));
});

export default router;
