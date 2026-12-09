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

## Mobile rule (Darren, 9 Dec 2026)

NO sidebars on mobile. Every surface with a sidebar (admin dashboard, customer dashboard, any page with sidebar navigation) hides the sidebar entirely on mobile widths (360px / 390px / 768px) and shows a bottom tab bar for navigation instead. Desktop keeps the sidebar. Bottom tabs cover the main sections (admin: overview, orders, products, customers, settings; customer: overview, orders, customizations, bookings, profile) with clear active states.

Expanded (Darren, 9 Dec 2026):
- Admin bottom tabs on mobile: 3 MAIN icons in the bar, plus a "More" tab that opens a menu/sheet with 4 MORE icons for the other pages. The admin dashboard must look and feel like a mobile app on phones (app-like navigation, spacing and touch targets), not a shrunken desktop page.
- Public pages + customizer (home, shop, product detail, customizer studio, book, contact, about): zero horizontal overflow at 360px/390px, nothing clipped, nothing running off-screen. The customizer (colour picker, preview, compare, submit) must fully work on a phone.
- The point: the client (Eric at Kwadat) must be able to update content himself, everywhere, from his phone. Every content-editing surface in admin (products, images, prices, collections, patterns, colours, pages/content, settings) must work from mobile through the bottom tabs, with no overflow and no desktop-only controls. The final tab structure is recorded here once implemented.

## Mobile tab structure (implemented 9 Dec 2026, round 2)

**Admin — bottom tab bar on phones (<768px), sidebar hidden entirely.**
3 main tabs: **Overview · Orders · Products**. "More" tab opens a slide-up sheet with
4 more icon tiles: **Customers · Consultations · Customizations · Payments**. The same
sheet lists the remaining sections under "All sections" so nothing is a dead end:
**Design & Security · Reports · Settings · Audit Log**. Every section is reachable
from a phone; tab bar icons are unique per section (grid, box, tag, users, calendar,
droplet, card, shield, chart, gear, clipboard) with count badges for pending orders,
pending bookings, pending requests and pending payments. If a role cannot see a
priority section, the bar fills with the next sections that role can see. Tab
targets are ≥56px tall; the sheet closes on Esc, backdrop tap and the × button.
Desktop keeps the full sidebar with the same icons, labels, active state and badges.

**Customer dashboard — bottom tab bar on phones (<768px).** 5 main tabs:
**Overview · Orders · Custom · Bookings · Profile**. "More" tab opens a sheet with
**My Submitted Designs · Additional Requests · Payment History · Notifications**
(unread count badge). All 9 dashboard sections stay reachable from a phone.
Content has bottom padding so the tab bar never covers the last row.

**Known mobile fixes (round 2):** the customizer studio grid blew out to ~394px at a
390px viewport (grid items default `min-width: auto`); both studio columns now carry
`min-w-0` and the region colour values wrap. Admin tables keep their horizontal
scroll containers (intentional, inside the card) — the page itself never overflows.

## Desktop admin (Darren, 9 Dec 2026)

Desktop admin dashboard: a well-detailed sidebar listing every section (overview, customers, products & fabric, consultations, customizations, orders, payments, design & security, reports, settings), each with its own unique icon, clear label, active state, and useful counts/badges (e.g. pending orders, pending requests). Overview built from clean modern cards (summary/stat cards, charts, recent activity, action queue) in the site design tokens — generous spacing, rounded cards, subtle shadows, clear hierarchy. Overview stats are real numbers from the demo data (customers, orders, sales/revenue, pending/completed orders, payments by status, bookings, customizations, entitlements), with date-range filters on charts where the checklist asks for them. Mobile rule still stands: sidebar hidden on mobile, bottom tabs (3 main + 4 under More) instead.

Layout (Darren, 9 Dec 2026): the overview is FULL DESKTOP with NO LONG SCROLLING — it must fit (or nearly fit) a 1440x900 viewport. Compact stat cards in a row across the top, charts and recent activity side by side below, action queue visible without scrolling down a long page. Dense multi-column layout, compact cards and spacing — not a long single-column page. Detail pages (tables, lists) may scroll as needed, but the overview itself must not be a long scroll.

Implemented 9 Dec 2026 (round 2): the overview is a dense 3-column row below the
stat cards — chart (5 cols) · action queue (4) · recent activity (3) — and the
public header/footer/banner are hidden on `/admin/*` routes (new `SiteChrome`
wrapper; the admin has its own shell, and the public chrome cost ~590px of
vertical space). Measured: document height is exactly 900px at 1440×900 — the
whole overview, sidebar included, fits with no scrolling. Public pages keep
their header/footer.

**Fix 1 — customizer linked from the public site (9 Dec 2026, post-launch).** The
studio existed at `/customize` but nothing linked to it. Now: "Customize" in the
public header (desktop nav + mobile menu), hero "Start a custom kente" goes to
`/customize` (WhatsApp kept as a secondary button + inside the modal), a "Design
your own kente" banner on `/shop`, a "Customize this cloth" CTA on every product
page (links to `/customize` — products carry pattern display names, not pattern
IDs, so there is no per-product designId mapping), and a Customize link in the
footer. Mobile nav links now have vertical padding (tap target ~36px tall).

**Fix 2 — public chrome on public pages only (9 Dec 2026, post-launch).**
`SiteChrome` now exempts `/admin/*`, `/dashboard`, `/customer` and `/auth/*`, and
the in-page `<DemoBanner />` was removed from the dashboard, guest lookup and all
four auth pages (it also lives in-page on public `/customize` and `/book`, where
it stays). The customer dashboard has its own slim app topbar (logo, user name,
sign out) + the existing bottom tabs on mobile; the guest lookup has a slim
topbar (logo, My dashboard, Sign in). The app topbars are plain `<div>`s, not
`<header>` elements, so the "no public header" check stays unambiguous. Auth
pages are logo + centred card only. Dashboard stat cards now use the SaaS
pattern (small-caps label on top, big tabular number below). Verified 40/40
automated checks (no `<header>`/`<footer>`, no public nav/cart/WhatsApp button,
no overflow at 1440/390, all Customize links present and tappable) plus
screenshots reviewed by eye in `sample/fix2-*.png`.

## Repo / deploy

**Pushed to GitHub:** https://github.com/darrendoyle933-cyber/kwadat-kente-gallery (`main`, latest commit `ac867cb7` — README records the digest-1751152695 fix + single-header fix and the new production deployment; code commit `ac867cb7`). **Vercel connected** (team "darrendoyle933-cyber's projects", project `kwadat-kente-gallery`, ID `prj_OsA77QOKhs6xTHarYgmGZJOXsV1Y`).

**LIVE (redeployed 9 Dec 2026, production):** https://kwadat-kente-gallery-darrendoyle933-cyber.vercel.app (deployment `dpl_4snD58mSLiecej9QCKUuaxusN1S1`, READY, target `production`; production alias assigned to it from the previous deployment `dpl_C63CgW1p4LbXUHBYt3TQx933vXQK`). Public: `/`; admin: `/admin`; customer dashboard: `/dashboard`; guest order lookup: `/customer`. `ssoProtection` and `passwordProtection` are OFF (no login wall on public pages). Demo logins — password `kwadat-demo-2026` for all: admin `super@kwadat.local`; customer `abena@demo.local` (also kwame@, ama@, yaw@, efua@, kofi@demo.local); guest lookup `KK-2026-000003` + `adwoa.frimpong@gmail.com`.

**Incident 9 Dec 2026 ~17:31 WAT — "Application error", digest `1751152695`:** Darren hit a server error opening the admin after logging in. Root cause: Next.js file tracing (nft) does NOT follow the dynamic `fs.readFileSync` of `data/db.json` in `src/lib/db.ts`, so the file was bundled into the API-route lambdas but NOT into any page lambda (29 routes, including every admin page and the customer dashboard). The admin layout calls `readDb()` once logged in, so every logged-in admin page crashed with `ENOENT: no such file or directory, open '/var/task/data/db.json'`. Fix (same deploy): `readDb()` now falls back to the seed JSON imported statically (`import seedDb from "../../data/db.json"` — webpack bundles it into every server chunk), so a missing data file boots on pristine seed data instead of crashing; disk-first behaviour is unchanged where the file IS present. Verified in the build: the seed is inside the admin chunk (`.next/server/chunks/7360.js`). This redeploy also removed the duplicated in-page `<header>` + demo banner from `/customize`, `/customize/[designId]` and `/book` (SiteChrome already provides one of each; the pages' own copies made two headers — the studio's "Signed in as" line and the extra links now live as a plain row in the page body). Verified live on the production domain: `/customize`, `/book`, `/customize/adwinasa` each have exactly 1 `<header>`; no "Application error" on any public route; `/api/patterns` returns 6 patterns.

**Deploy route (verified 9 Dec 2026):** the Vercel GitHub integration is NOT installed, so there is no git auto-deploy — `create_git_project` failed ("install the GitHub integration first"; Darren installs it in the Vercel dashboard if wanted). Deployments are file-based via the Vercel connector: `upload_file` per file (base64 + SHA1 in `xVercelDigest` + `contentLength`; the CLI `--arguments-json` has a ~128KB per-argument limit, so each file must stay under ~96KB — photos were compressed to fit, see below) then `create_deployment` with the files as `{file, sha, size}` references. Uploaded files are content-addressed by SHA1 — BUT a redeploy must still upload every file whose blob is not already in the store: a `create_deployment` that references a missing SHA fails the whole call with `missing_files` (hit 9 Dec 2026 — uploading all 169 files fixed it). Manifests/scripts live in `~/workspace/kwadat-deploy/` (`manifest.json`, `deploy-args.json`, `upload-results.json`, `staging/` for the compressed images/logos) — NOT `/tmp`, which gets cleared. Also note: `create_deployment` with `target: "production"` does NOT move the team's production alias (`kwadat-kente-gallery-darrendoyle933-cyber.vercel.app`) — it stayed on the old deployment and the domain kept serving old code until `assign_alias` moved it explicitly. Always verify with `list_deployment_aliases` + a live header check after a deploy.

**Caveat — live images are compressed copies, not the originals:** the 15 demo photos + logos could not be uploaded at full size (argv limit), so the live site serves compressed versions (JPEGs resized to 640–1000px, quality 28–62; the white logo at the 512px variant). Originals stay untouched in `public/images/` / `public/logo/`. On phones the difference is negligible; on large desktop screens the hero/product photos are slightly softer than the originals.

**Caveat — GitHub repo has no binaries:** the GitHub push path is text-only, so binary assets (photos in `public/images/`, logo/icons, `sample/` screenshots, `.figcraft`) are NOT in the repo. A deploy from GitHub alone would render WITHOUT photos/logo — always deploy via the file-based route above until the Vercel GitHub integration is installed AND the binaries are in the repo (they are not, and cannot be pushed via `push_files`).
