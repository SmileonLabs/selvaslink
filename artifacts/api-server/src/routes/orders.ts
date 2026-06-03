import { Router } from "express";
import { db, ordersTable, orderItemsTable, productsTable } from "@workspace/db";
import { eq, inArray, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router = Router();

function generateOrderNumber(): string {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(Math.random() * 1_000_000).toString().padStart(6, "0");
  return `SL${ymd}${rand}`;
}

function mapOrder(order: Record<string, unknown>, items: Record<string, unknown>[]) {
  return {
    ...order,
    totalAmount: Number(order["totalAmount"]),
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
    items?: { productId: string; quantity: number }[];
  };

  if (!body.recipientName || !body.phone || !body.address) {
    res.status(400).json({ message: "수령인, 연락처, 주소를 모두 입력해 주세요." });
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
      totalAmount: String(totalAmount),
      status: "paid",
      paymentMethod: "mock",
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

export default router;
