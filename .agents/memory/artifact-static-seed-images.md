---
name: Hosting static/seed images for an artifact
description: How to host product/seed images in this pnpm monorepo so they serve in both dev and prod without object storage.
---

# Static seed images for a web artifact

To give DB seed rows (e.g. product `imageUrl`) real images without standing up Object Storage:

1. Generate/save the images into the artifact's `public/` folder, e.g. `artifacts/shop/public/products/*.png`.
2. Store the `imageUrl` in the DB as a **root-relative URL that includes the artifact's base path**, e.g. `/shop/products/protein-shake.png` (the shop's `BASE_PATH`/previewPath is `/shop/`).

**Why this works in dev AND prod:** Vite serves `public/` at the artifact base in dev and copies it into the build output (`dist/public`) for the static prod serve. The global reverse proxy routes `/shop/*` to the shop artifact, so a root-relative `/shop/...` URL resolves correctly from any artifact (same-origin proxy), including the admin app at `/`.

**How to apply / caveats:**
- The base-path prefix is hardcoded into the DB value. If the artifact's deploy prefix ever changes (e.g. `/store/`) or images move to a separate CDN/origin, you must re-seed or migrate the `imageUrl` values. For a more flexible setup, store just an asset key and prepend a configurable base at the API response layer.
- Object Storage (object-storage skill) is the heavier, fully-production-grade alternative — only reach for it when uploads/CDN/ACLs are actually needed.
