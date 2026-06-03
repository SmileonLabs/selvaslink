---
name: Order/payment state transitions
description: How order status changes (confirm-payment, cancel) must be written in the API to stay race-safe and enforce the state machine.
---

# Order/payment state transitions must be atomic conditional updates

Any endpoint that changes an order's `status` (e.g. confirm-payment, cancel) must
do it as a **single atomic conditional UPDATE** whose `WHERE` includes the allowed
source status, then check whether a row was returned:

```ts
const [updated] = await db.update(ordersTable)
  .set({ status: "paid", paidAt: new Date() })
  .where(and(eq(ordersTable.id, id), eq(ordersTable.status, "pending_payment")))
  .returning();
if (!updated) { /* 404 if order missing, else 409 illegal transition */ }
```

**Why:** A read-then-write (`select` current status, then unconditional `update`)
lets concurrent requests (e.g. confirm + cancel in parallel, or double-confirm)
both pass the guard and both succeed, leaving non-deterministic payment state.
This is a hard fail for PG사 심사 (payment gateway review). The conditional WHERE
makes the DB the single arbiter; at most one writer wins, the rest get 0 rows.

**How to apply:** When adding/editing any order status transition, never trust a
prior `select` for the guard. Encode the legal source states in the `WHERE`
(`eq` for one, `inArray` for several), and never rely on the frontend to restrict
which transitions are reachable. Current policy: `pending_payment -> paid`;
cancel allowed only from `pending_payment` or `paid` (not shipping/delivered).
