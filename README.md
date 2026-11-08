<div align="center">

# 🏠 RentGrid

**Rental management, without the bloat — built for landlords with 1–20 units.**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![NextAuth](https://img.shields.io/badge/Auth-NextAuth_v5-7c3aed?style=flat-square)](https://authjs.dev/)

*Collect rent. Track leases. Handle maintenance. Export tax-ready numbers. Breathe.*

</div>

---

## ✨ What RentGrid does

| For landlords | For tenants |
|---|---|
| 📊 **Dashboard** — properties, units, expected rent, collected-to-date | 🏡 **My Home** — active lease & unit details |
| 🏢 **Properties & Units** — manage your portfolio in minutes | 💳 **Payments** — view history and pay online (when Stripe is configured) |
| 👥 **Tenants & Leases** — onboard tenants, track lease terms | 🛠️ **Maintenance** — submit and track requests |
| 💰 **Payments** — record rent/fees, apply late fees, view status | 🔐 **Secure access** — role-based portal |
| ⏰ **Late fees** — idempotent engine + manual trigger + cron endpoint | |
| 🧾 **Expenses** — Schedule E–style categories, receipt uploads | |
| 📄 **Tax report** — CSV export with category totals | |
| 🔧 **Maintenance** — triage and update request status | |

> **Money is handled in integer cents** end-to-end — no floating-point surprises.

## 🧱 Tech stack

- **Framework:** Next.js 14 (App Router) + React 18
- **Language:** TypeScript (`strict`)
- **Styling:** Tailwind CSS
- **Auth:** NextAuth v5 (beta) + Prisma Adapter, credentials/JWT, `landlord` / `tenant` roles
- **Database:** Prisma + SQLite (local MVP; migrate-friendly baseline included)
- **Payments (config-gated):** Stripe Checkout + signed webhook sync
- **Email (config-gated):** Resend
- **Uploads:** Local receipt storage (MVP), served via auth-gated route

## 🚀 Quick start

### 1) Install

```bash
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` is used because of a `next-auth`/`nodemailer` peer dependency conflict in the current dependency set.

### 2) Configure environment

```bash
# Windows PowerShell
Copy-Item .env.example .env.local

# macOS/Linux
cp .env.example .env.local
```

Minimum required:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
NEXTAUTH_URL="http://localhost:3000"
```

Optional (enable when ready): `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `CRON_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`, `UPLOAD_DIR`.

### 3) Set up the database

```bash
npm run db:push          # quick local sync
# or
npm run db:migrate       # Prisma Migrate workflow

npm run db:seed          # optional demo data
```

**Demo seed (after `db:seed`):** `owner@example.com` / `password123`

### 4) Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → sign up / sign in → `/app/*`.

## 🗂️ Project map

```text
app/
  layout.tsx                 # root shell + session
  page.tsx                   # landing
  login/ signup/             # auth pages
  app/                       # authenticated app (role-aware nav)
    dashboard/ properties/ tenants/ payments/ expenses/ maintenance/   # landlord
    tenant/                  # tenant portal (home, payments, maintenance)
  api/                       # route handlers (auth-scoped, owner/tenant checks)
    late-fees/ cron/late-fees/ stripe/checkout/ stripe/webhook/ uploads/[name]/
auth.ts                      # NextAuth config
lib/
  authz.ts db.ts format.ts lateFees.ts notify.ts
prisma/
  schema.prisma migrations/ seed.ts
```

## 🔌 Key endpoints & behaviors

| Endpoint | Purpose | Notes |
|---|---|---|
| `POST /api/late-fees` | Apply late fees (landlord) | Idempotent per source rent payment |
| `POST /api/cron/late-fees` | Cron late-fee run | `Authorization: Bearer $CRON_SECRET` |
| `POST /api/stripe/checkout` | Create Stripe Checkout session | Works with Stripe env vars set |
| `POST /api/stripe/webhook` | Verify + sync payment status | Requires Stripe webhook secret/signature |
| `GET /api/uploads/[name]` | Serve receipt files | Auth-gated; local `UPLOAD_DIR` |
| `GET /api/tax-report` | Download expense CSV | Schedule E–style category totals |

## 🧪 Verify

```bash
npm run lint
npx tsc --noEmit
npx prisma validate
```

## ⚠️ Production checklist (before going live)

- [ ] Set strong `NEXTAUTH_SECRET` and public `NEXTAUTH_URL` (HTTPS)
- [ ] Use a production database (SQLite + local disk is MVP-only) and run `npm run db:migrate:deploy`
- [ ] Configure Stripe (ACH/payment methods, webhook endpoint, live keys) and test end-to-end
- [ ] Schedule `POST /api/cron/late-fees` with `CRON_SECRET`
- [ ] Configure Resend (`RESEND_API_KEY`, `MAIL_FROM`) if using email
- [ ] Move uploads to durable storage (S3/R2/etc.) — current implementation is local-disk MVP
- [ ] Add tests/CI, monitoring, rate limits, and dependency/security updates (`next`, `next-auth` beta, Prisma)

## 📜 Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | `prisma generate && next build` |
| `npm start` | Run production build |
| `npm run lint` | Next/ESLint |
| `npm run db:push` | Sync schema (quick) |
| `npm run db:migrate` | Create/apply dev migration |
| `npm run db:migrate:deploy` | Apply migrations (deploy) |
| `npm run db:seed` | Seed demo data |

---

<div align="center">

**RentGrid** — small-portfolio rentals, handled with care.  
Built with Next.js, Prisma, and a bias for practical defaults.

</div>
