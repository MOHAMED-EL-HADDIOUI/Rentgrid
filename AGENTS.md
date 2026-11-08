# AGENTS.md

## Stack and layout (verified)
- Next.js 14 App Router + TypeScript (`"strict": true`), Tailwind. Not a git repo. No README/CI/existing agent rules found.
- Entrypoints/wiring: `app/layout.tsx` (root shell + `auth()` session), `app/page.tsx`, `app/app/*` (dashboard/CRUD pages), `app/api/*/route.ts` (route handlers). Auth config is root `auth.ts` (NextAuth v5 beta, Prisma adapter, credentials provider, JWT session; user `id`/`role` injected via callbacks/casts).
- Data layer: `prisma/schema.prisma` (SQLite, `file:./dev.db`; models include `User`, `Property`, `Unit`, `TenantLease`, `Payment`, `Expense`, `MaintenanceRequest`). Prisma client singleton in `lib/db.ts`; shared helpers in `lib/format.ts`. Path alias `@/*` → repo root (`tsconfig.json`).

## Commands
- Install/dev: `npm install`; `npm run dev` (Next dev server). Env: copy `.env.example` → `.env.local` (or `.env`) and set `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (example uses SQLite `file:./dev.db`, `http://localhost:3000`).
- Build/run: `npm run build` runs `prisma generate && next build`; `npm start` serves the build. `postinstall` also runs `prisma generate` — Prisma client generation is expected on install/build.
- Lint: `npm run lint` (`next lint`). No `test` or `typecheck` script configured; there are no test files/config found. If verifying types, use `npx tsc --noEmit` (project uses `noEmit`).
- Database: `npm run db:push` (quick sync) or `npm run db:migrate` / `db:migrate:deploy` (Prisma Migrate; baseline in `prisma/migrations/`). `npm run db:seed` runs `ts-node ... prisma/seed.ts` (demo owner/property/unit). SQLite DB is `prisma/dev.db`. Schema additions: `Payment.kind`/`note`; expense `receiptUrl` served via `/api/uploads/*` (local `UPLOAD_DIR`, default `uploads/`). Late fees: landlord `POST /api/late-fees`; cron `POST /api/cron/late-fees` with `Authorization: Bearer $CRON_SECRET`. Stripe: `POST /api/stripe/checkout` + signed `/api/stripe/webhook` work when `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` are set (tenant “Pay” uses checkout). Email via Resend when `RESEND_API_KEY` set.

## Repo-specific gotchas
- Money/rent/fees/amounts are stored as integer **cents** (see Prisma schema and API/dashboard usage); keep UI/API math in cents and format via `lib/format.ts` (`money`). Expense create converts USD → cents; payment create converts USD → cents; tenant lease rent/unit rent are sent as cents from UI.
- Auth/session: server code reads `(session.user as any).id/role` (JWT callbacks set them). API routes generally require an authenticated owner (`401` on missing user) and scope queries by `ownerId` / owned-property checks — preserve this ownership scoping when adding endpoints. Payments/maintenance pages exist at `app/app/payments` and `app/api/payments`.
- NextAuth/Prisma are on beta/major versions (`next-auth@5.0.0-beta`, Prisma 6, Next 14). Match existing patterns before introducing newer APIs.
- `.gitignore` added for `node_modules`, `.next`, env files, `prisma/dev.db*`, and `uploads/`; `.env.local` may already exist locally — do not commit secrets or broaden env exposure. Prefer `.env.example` for new required vars (Stripe/upload vars optional).
- Generated/runtime artifacts (`.next/`, `node_modules/`, `prisma/dev.db`) may exist locally; avoid editing generated output — change source (`app/`, `lib/`, `components/`, `prisma/schema.prisma`) instead.
