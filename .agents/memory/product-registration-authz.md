---
name: Product registration authorization
description: Authorization rules when multiple roles can register/edit products in Sellink.
---

# Multi-role product registration authz

Products can be registered by linker, brand, creator, and admin (not just brand). Key constraints:

- **Widening a route's role gate requires object-level ownership checks.** When `PATCH /products/:id` was opened to linker/brand/creator/admin, it gained a broken-access-control hole: any business user could edit any product (including commission fields). Fix: admin may edit any; everyone else only when `registeredById === auth.userId` (403 otherwise).
  **Why:** role gate alone (`requireRole`) only checks *what kind* of user, not *which* record they own.
  **How to apply:** any time you broaden `requireRole(...)` on a mutating route that touches a specific record, add a registrant/owner check too.

- **Linker registration invariant:** when role=linker, `brandId`, `creatorId`, `brandCommissionRate`, `creatorCommissionRate` are all required (enforce server-side in `POST /products`, not just in the UI). brand role auto-sets brandId=self; creator role auto-resolves own creator row.

- **brandId is nullable** on products now. A deal cannot be proposed on a brand-less product — `POST /deals` returns 400 when `product.brandId` is null. Consumers of `Product.brandName` (e.g. the shop artifact) must coalesce null.
