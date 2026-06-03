---
name: Vite Fast Refresh + React context files
description: Why React context provider files must not also export hooks/the context object.
---

# Fast Refresh boundary for context files

A file that exports BOTH a React component (e.g. `AuthProvider`) AND non-component values (the `createContext` object, a `useX` hook) breaks Vite/React Fast Refresh. On HMR edit, Fast Refresh recreates the context object; the already-mounted provider holds the old one while consumers read the new (null) one → `useX must be used within Provider` crash mid-session. Fresh page loads still work, so it looks intermittent.

**Why:** react-refresh only treats a module as a refresh boundary if it exports components only. Mixed exports force `hmr invalidate ... Could not Fast Refresh (export removed)` and stale context identity.

**How to apply:** split context modules in two —
- `auth-context.ts` (no JSX): `createContext`, the context value type, and the `useAuth` hook.
- `AuthContext.tsx`: imports the context, exports ONLY the `<AuthProvider>` component.
Point all `useAuth` imports at the `.ts` file. Do not re-export the hook from the `.tsx` file (that reintroduces the mixed export).
