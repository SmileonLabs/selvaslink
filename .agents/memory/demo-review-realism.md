---
name: Demo review realism
description: How to generate believable seed/demo product reviews (구매후기) so they don't look templated
---

# Demo review realism

When generating seed 구매후기 (product review) comment text, two things make or break believability:

1. **Length variety.** All-same-length one-liners read as fake. Mix buckets — roughly short (~35%, one clause), medium (~40%, 2–3 sentences with opener/closer), long (~25%, 3–5 sentences with a context sentence). Compose from category-specific "body" phrase pools + generic openers/closers/long-extras, shuffled per review.

2. **Rating–tone consistency.** The comment tone MUST match the star rating or it looks broken (a 2★ with "만족합니다" is an obvious tell). 5★ enthusiastic, 4★ positive (occasional minor caveat), 3★ mixed ("~는 괜찮은데 다만 ~아쉬워요"), 2★ critical. Generate low-rating (2–3★) reviews from a separate negative/mixed phrase pool.

**Why:** User rejected uniform one-line reviews as unrealistic; a first pass that only varied length left low-star reviews with all-positive text, which the user would spot.

**How to apply:** Reviews live in the `reviews` table (dev DB), keyed to `products` by category. Regenerate by loading id+rating+category, composing per-rating/per-category, and batch-updating via `UPDATE reviews AS r SET comment=v.comment FROM (VALUES ...) AS v(id,comment) WHERE r.id=v.id` in chunks (~40 rows). Watch Korean particle grammar when concatenating full sentences — never append a josa like "은/는" onto a clause that already ends in "요".
