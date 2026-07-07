---
name: UUID route param validation
description: Express routes that put a request-supplied id into a Postgres uuid-column WHERE clause must validate UUID shape first, or malformed input becomes a 500.
---

Any Express route that takes an id from `req.params` or `req.body` and uses it directly
in a WHERE against a `uuid` column must validate the UUID format **before** the query.

**Why:** Postgres raises `invalid input syntax for type uuid` for malformed strings.
Drizzle surfaces this as an unhandled rejection → controlled logic never runs → client
gets a 500 instead of a proper 400/404/empty result. Caught in review of the reviews
feature (`GET /products/:id/reviews`, `POST /reviews`).

**How to apply:** Test with
`/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i` up front. For a
public GET list, return `[]` on a non-UUID id; for a mutating POST, return 400.
There is no centralized async error middleware normalizing DB errors, so each route
owns this guard.
