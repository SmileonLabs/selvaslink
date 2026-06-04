---
name: Demo seed data auto-resyncs to production on deploy
description: How seed-content edits (creators/products) reach an already-populated prod DB without manual SQL
---

The API server reconciles its demo dataset to match the seed on startup, so editing
the seed and republishing is enough to update production — no manual prod SQL, no DB
removal in the publish UI.

**Mechanism:** `seedOrResync(passwordHash)` (in the db lib's seed module), called at
api-server startup BEFORE the server starts accepting traffic. Inside one
transaction under `pg_advisory_xact_lock`:
1. products empty -> full seed (the old seed-if-empty behavior).
2. else if the product-name set AND creator-channel-name set already match the seed
   constants -> in-sync, no-op (steady state; takes no further locks).
3. else (drift) -> `LOCK TABLE orders, order_items IN ACCESS EXCLUSIVE`, re-count
   orders; if any real orders exist -> skip (never touch live shop data); otherwise
   FK-safe child-first deletes of the seed tables (NO truncate/CASCADE) + reseed.

**Why this shape:** prod DB is read-only from agent tooling, and a plain seed-if-empty
never refreshes an already-populated prod DB, so seed edits used to silently NOT reach
prod. The orders guard + ACCESS EXCLUSIVE lock + non-cascading deletes exist because
`orders`/`order_items` live in the same DB and FK to products/users; a blind
`TRUNCATE ... CASCADE` could wipe real customer orders. The design's hard invariant:
**once real shop orders exist, resync never mutates seed data again.**

**How to apply:** to push changed demo content (swap creators, add/remove products)
to production, just edit the seed and republish. To detect more kinds of drift, widen
the name-set constants used by the in-sync check. If you ever need to force a resync on
a prod DB that already has orders, you must do it deliberately by hand — the automatic
path intentionally refuses.
