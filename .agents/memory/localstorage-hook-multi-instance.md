---
name: localStorage-backed hooks with multiple instances
description: Why per-instance localStorage hooks (cart, etc.) go stale across components and the same-tab sync pattern that fixes it
---

# localStorage-backed hooks shared across components

When a hook holds `useState` seeded from localStorage (e.g. `useCart`), each component that calls it gets an **independent** state copy. The native `storage` event only fires in **other** tabs, so writes from one component (a product card) do NOT update another instance (the header badge) in the same tab.

**The fix (pattern):**
- On every write, persist to localStorage AND `window.dispatchEvent(new Event('<name>-updated'))`.
- In the hook's `useEffect`, subscribe to BOTH `storage` (cross-tab) and the custom `'<name>-updated'` (same-tab) event, each re-reading from localStorage. Remove both in cleanup; keep the reload callback stable via `useCallback([])` so add/remove references match.
- Mutations must compute from a fresh `readCart()`/localStorage read, NOT from the closed-over state, or independent instances diverge (last-write-wins clobber).

**Why:** Dispatching a custom event but never subscribing to it is a silent no-op — the badge stays stale while the data is actually saved. This exact bug shipped in the shop cart.

**How to apply:** Use for any localStorage-backed shared client state read by more than one mounted component. Firing a toast from inside the mutation (e.g. `addItem`) is fine for a UI-facing hook; add an optional `{ silent }` flag if a non-UI caller ever needs it.
