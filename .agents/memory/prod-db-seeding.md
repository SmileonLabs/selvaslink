---
name: Production DB seeding on Replit
description: Why empty production DB persists across republishes, and the app-startup seed-if-empty workaround
---

# Empty production database on republish

**Symptom:** Live/published app shows no data (e.g. Shop products empty) even though dev DB is full and republished many times.

**Root cause:** Replit's publish-time "Set up production DB with current development data" copy runs ONLY when the production DB is first *created*. Once the prod DB exists (even empty), every later republish skips the copy. So republishing alone never re-seeds.

**Two fixes:**
1. Manual: Database tool → Settings → Remove database, then Publish with "Create production database" + "copy development data" ON. Works but depends on the user navigating the publish UI correctly.
2. Code (reliable, agent-controllable): seed-if-empty at API-server startup. The deployed server connects to the prod DB, so it can backfill.

**seed-if-empty pattern (this repo):** `seedIfEmpty(passwordHash)` in `lib/db/src/seed.ts`, called from api-server `index.ts` after `app.listen`.
- Data-only (NO DDL — startup DDL self-heal is forbidden by the migration skill; data seeding is allowed).
- Wrapped in one `db.transaction` → atomic, so a failed seed rolls back fully and retries next boot (no partial state).
- `pg_advisory_xact_lock(<const>)` inside the txn → safe across multiple autoscale instances (only one seeds).
- Guard = products table empty; skips when data present (dev stays untouched).
- Non-fatal: errors caught + logged so prod boot / `/api/healthz` never fails from seeding.
- `runSeedInserts(tx, hash)` is shared; dev `scripts/src/seed.ts` truncates then calls it.

**Why:** Cannot write to prod DB from agent tooling (executeSql production is read-only); startup seed is the only agent-controllable path to populate an already-created empty prod DB.

**Note:** This MVP intentionally seeds demo login accounts (admin@sellink.io / password123 etc.) into prod — that IS the intended demo dataset, same as the "copy dev data" feature would produce. Not an accidental credential leak.

**Stale seed content on prod (gotcha):** `seedIfEmpty` is empty-guarded, so *editing* seed values (e.g. changing the demo creators to real people + adding a column value) does NOT refresh existing prod rows. After publish, an added column gets the DDL but existing rows keep old values / NULL. To push changed demo-seed content to prod you must update prod data explicitly (targeted UPDATE by old key, or remove+recreate prod DB). Don't expect a republish alone to reflect seed-data edits.
**Why:** prod already has rows → empty guard short-circuits → only schema migration applies, not data.
