# Kwadat Kente Gallery — Demo App

Hand-woven authentic Ghanaian kente since 1995. A Next.js demo storefront + customer
app + admin dashboard for **Kwadat Kente Gallery Ltd** (client of Nosyra Digital).

> **DEMO — not the live site.** Prices are placeholders, payments are simulated,
> data resets to the seed, and no real money moves. No domain or hosting has been
> purchased. Real product prices, real product photos, live Paystack credentials and
> the domain still await the client (see CLIENT-CONTENT-CHECKLIST.md).

## Run it

```bash
npm install
npm run seed    # restores the prefilled demo data (data/db.json)
npm run dev     # http://localhost:3000
npm run build   # production build gate
```

Reset the demo data any time from **Admin → Settings → Reset demo data**
(super-admin only), or with `npm run seed`.

## Demo logins (password for all: `kwadat-demo-2026`)

| Role | Email |
| --- | --- |
| Super Administrator | super@kwadat.local |
| Product / Content Manager | content@kwadat.local |
| Order Manager | orders@kwadat.local |
| Consultation Manager | consult@kwadat.local |
| Customization Manager | custom@kwadat.local |
| Customer | abena@demo.local (also kwame@, ama@, yaw@, efua@, kofi@demo.local) |

Guest checkout works without an account. Guest order lookup: **/customer**
(demo: `KK-2026-000003` + `adwoa.frimpong@gmail.com`).

## What is built

- **Public site** — home, shop (filters), product detail, services, our story,
  contact, full terms. Cart + guest checkout with the 70% deposit model.
- **Customizer** — 6 patterns, live SVG preview, colour spectrum / HEX / RGB,
  named combinations, side-by-side compare, draft save, submit.
- **Accounts** — register / login / password reset, customer dashboard (9 sections),
  consultation booking with real availability, guest order tracking.
- **Admin dashboard** — overview (cards, chart, action queue), customers,
  products, consultations, customizations, orders, payments, design & security,
  10 reports (date filters + CSV export), settings, audit log. 5 roles with
  server-side enforcement.
- **Entitlements** — one-time customization access, granted only by a verified
  payment or an explicit admin grant / additional-request approval. Enforced
  server-side in the route handlers; the UI only surfaces the result.
- **Payments** — Paystack in test/placeholder mode. `/api/payments/simulate`
  is the only state-flipping verification; a browser redirect is never proof
  of payment. Money is always computed server-side from server prices.

## Architecture decisions

### ADR-001 — Data layer: file-backed JSON store (`src/lib/db.ts`)

The full scope needs persistent server-side data (accounts, entitlements,
bookings, audit log) and server-side entitlement enforcement. localStorage
alone cannot enforce anything, and the demo must run with no paid services
and no external database to provision.

**Decision:** a single JSON file (`data/db.json`) behind a server-only module
(`src/lib/db.ts`, never imported by client components), with an in-memory
cache, atomic tmp+rename writes, a write queue (no concurrent-write races),
and per-collection CRUD helpers. Design assets live in `data/protected/`
(original artwork, never served publicly) vs `public/images/` (previews).

**Consequences:** single-process only (fine for a demo and for `next start`);
reset is one command (`npm run seed`); production would move this module to a
real database (Postgres via Prisma/Drizzle) without changing the route
contracts — the API surface is the boundary. Audit writes go through the same
store so every admin action is recorded.

**Serverless note (added 9 Dec 2026):** on a read-only filesystem such as
Vercel serverless, the atomic disk write fails and `persist()` falls back to
in-memory only (one warning logged). Mutations then work inside a warm
instance but reset on cold start and are not shared across instances. That is
acceptable for a demo walkthrough; it is NOT production behaviour.

### ADR-002 — Auth: scrypt password hashing + httpOnly session cookie

`src/lib/auth.ts`. Passwords hashed with Node `crypto.scrypt`
(`scrypt:salt:key`); sessions are 7-day httpOnly cookies (`kk_session`),
validated server-side on every protected route. Roles and the permission
matrix (addendum §B5) are enforced in `src/lib/api-helpers.ts`
(`requireAdminModule` / `requireAdminManage`) — never in the UI alone.

### ADR-003 — Money: server-side only

Order totals, deposit (70%), balance (30% + shipping), shipping rates and
entitlement consumption are all computed in route handlers from server
prices. The client sends quantities and selections, never prices.

## Business rules (proposal §31, configurable defaults — see Admin → Settings)

Guests purchase only. Payment before entitlement activation. Drafts do not
consume an entitlement. No consultation fee at booking. Expiry off by
default. Additional-request fee configurable (demo GH₵500 access fee).
Consultation optional. Previews free. Every one of these is a setting, never
hard-coded.

## Production timelines (from the client's Terms & Conditions)

Female cloth 6–8 weeks · male full cloth 8–10 weeks · stoles/baby cloths 3–5
weeks · royal regalia 8–10+ weeks. Production starts only after a 70% deposit
AND written approval of the final design/colour/pattern. Balance + shipping
cleared before dispatch. Full terms at **/terms**.

## Contact (the only contact details used anywhere)

- Email: **kwadat.kente@gmail.com** (never the old Yahoo address)
- WhatsApp: +233 594064096 · Hotline: 030 295 3627
- Studio: 54 Cactus Street, Teshie Nungua Estates, Accra — GPS GZ 027-4626
- Postal: P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana
- Hours: Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed
- Instagram: @kwadatkente_

## Tech

Next.js 15.5 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4
(design tokens from the FigCraft export in `src/app/globals.css`) · Playfair
Display + Inter via CSS `@import` (no `next/font`, no binary font files).

## Repo / deploy

**Not yet pushed.** The GitHub repo does not exist yet — Darren still has to
create/confirm it. Do not push or deploy until then (workflow: GitHub push →
Vercel deploy → live verification → handover).
