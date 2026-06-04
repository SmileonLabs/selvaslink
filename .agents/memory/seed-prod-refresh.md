---
name: Seed does not refresh existing prod data
description: Why creator/product seed edits don't show up in production after deploy
---

The DB seed runs via an empty-guarded `seedIfEmpty`-style path: it only inserts when the
target tables are empty. Editing `lib/db/src/seed.ts` and running the seed locally updates
**dev** only (dev is reseeded explicitly).

**Why:** Production already has rows, so the empty guard skips the insert — deploying new
seed values does NOT overwrite/refresh existing prod rows.

**How to apply:** When a task changes seed content (e.g. swapping creators, products) and the
user expects it live in production, the prod DB must be updated separately (manual SQL update
or a one-off migration/script against the prod database). Tell the user this; don't assume a
deploy propagates seed edits.
