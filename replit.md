# Sellink

B2B SaaS 커머스 딜 플랫폼 — 브랜드 파트너, 링커(중계인), 크리에이터를 연결해 상품 딜을 만들고 수익을 공유하는 서비스.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — API 서버 실행 (port 8080, /api 경로)
- `pnpm --filter @workspace/sellink run dev` — 프론트엔드 실행 (Vite)
- `pnpm run typecheck` — 전체 타입 체크
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — OpenAPI → React Query hooks + Zod 스키마 재생성
- `pnpm --filter @workspace/db run push` — DB 스키마 변경 적용 (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4 + shadcn/ui + wouter (SPA routing)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Font: Pretendard (Korean)
- Primary color: #2563EB (blue-600)

## Where things live

- `artifacts/sellink/` — 프론트엔드 React+Vite SPA
  - `src/data/` — Mock data (users, creators, products, deals, settlements, activities)
  - `src/contexts/AuthContext.tsx` — 역할 기반 인증 컨텍스트 (localStorage, mock)
  - `src/components/layout/` — AppLayout, Sidebar, Header
  - `src/components/common/` — StatCard, StatusBadge, EmptyState
  - `src/pages/admin/` — 관리자 페이지 (dashboard, users, products, deals, settlements)
  - `src/pages/linker/` — 링커 페이지 (dashboard, products, creators, deals, settlements)
  - `src/pages/creator/` — 크리에이터 페이지 (dashboard, offers, campaigns, earnings)
  - `src/pages/brand/` — 브랜드 페이지 (dashboard, products, products/new, deals, settlements)
  - `src/utils/format.ts` — 금액(₩), 날짜(YYYY.MM.DD), 팔로워 포맷 유틸
  - `src/utils/status.ts` — 상태 라벨, 배지 variant 매핑
- `artifacts/api-server/` — Express API 서버
- `lib/db/src/schema/` — Drizzle ORM 스키마 (users, creators, products, deals, settlements, activities)
- `lib/api-spec/openapi.yaml` — OpenAPI 3.0 스펙 (source of truth)
- `lib/api-client-react/src/generated/` — Orval 생성 React Query hooks

## Architecture decisions

- MVP는 mock data로 구동 (localStorage auth, `src/data/*.ts` 파일)
- 역할 기반 라우팅: `/admin`, `/linker`, `/creator`, `/brand`
- 인증 없이 접근 시 `/login`으로 리다이렉트
- Wouter를 라우팅 라이브러리로 사용 (React Router 대신)
- API 경로는 `/api` 프리픽스, 프론트엔드는 `BASE_URL`로 접근

## Product

4가지 역할:
- **Admin** — 전체 회원/상품/딜/정산 관리, 승인 워크플로우
- **Linker (링커)** — 브랜드 상품 탐색 → 크리에이터에게 딜 제안 → 수익 수취
- **Creator (크리에이터)** — 받은 제안 수락/거절, 캠페인 트래킹, 수익 정산
- **Brand Partner (브랜드)** — 상품 등록, 딜 현황 모니터링, 커미션 정산

## User preferences

- UI 언어: 한국어
- 금액 포맷: ₩1,234,567
- 날짜 포맷: YYYY.MM.DD
- 이모지 사용 금지
- 컴포넌트에 `data-testid` 속성 필수 (테스트 자동화용)

## Gotchas

- `wouter`의 `<Redirect>`는 `wouter` v3+에서 사용 가능
- `BASE_URL`은 Vite가 주입 (`import.meta.env.BASE_URL`)
- API 서버는 port 8080, 공유 프록시가 `/api` 경로로 라우팅
- 프론트엔드는 직접 localhost 포트 접근 금지, 프록시 경유 필수
- React Context 파일은 Provider 컴포넌트와 hook/context를 한 파일에서 함께 export 금지 (Vite Fast Refresh 깨짐 → "useX must be used within Provider" 크래시). context+hook은 `*-context.ts`(JSX 없음), Provider는 `.tsx`로 분리. 예: `contexts/auth-context.ts` + `contexts/AuthContext.tsx`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
