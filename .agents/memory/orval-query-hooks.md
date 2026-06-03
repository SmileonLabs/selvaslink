---
name: Orval query hooks require queryKey when passing query options
description: TS error when passing { query: { enabled } } to generated useX query hooks
---

When calling an Orval-generated React Query hook (e.g. `useListOrders`, `useGetOrder`) and you need to pass query options like `enabled`, TypeScript requires `queryKey` too — the generated option type is the full `UseQueryOptions`, which makes `queryKey` mandatory in TanStack Query v5.

**Symptom:** `error TS2741: Property 'queryKey' is missing in type '{ enabled: boolean; }'`.

**Fix:** import the matching generated key getter and pass it explicitly:
```ts
useListOrders({ query: { queryKey: getListOrdersQueryKey(), enabled: isAuthenticated } });
useGetOrder(id, { query: { queryKey: getGetOrderQueryKey(id), enabled: isAuthenticated && !!id } });
```
Both `getXQueryKey` getters are exported from `@workspace/api-client-react`.

**Why:** the runtime `getXQueryOptions` defaults the key internally, but the static type still demands it, so callers must supply it.
