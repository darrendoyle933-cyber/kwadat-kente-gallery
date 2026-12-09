# PHASE 3B — FULL SCOPE ADDENDUM (9 Dec 2026, supersedes "original scope only")
Source: FEATURE-CHECKLIST.md (re-read of the full 32-section proposal, 13 Nov 2026).
This addendum EXTENDS the Phase 3 brief (which stays valid for the corporate site,
shop, product pages, T&Cs, deposit model, tokens, fonts, logo, photos). Build ALL of it.

## B1. PRODUCTS — 12 (the 8 from Phase 3 §6 + 4 new)
| id | Name | Category | Collection | Price GH₵ | Unit | Stock | Timeline |
|---|---|---|---|---|---|---|---|
| classic-kente-cloth | Classic Kente Cloth | Kente Cloth | Classic | 1,500 | per 6-yard cloth | 12 | 8–10 wks |
| royal-kente-cloth | Royal Kente Cloth | Kente Cloth | Royal | 3,200 | per 8-yard cloth | 6 | 8–10+ wks |
| engagement-kente-set | Engagement Kente Set | Engagement & Wedding | Ceremony | 4,800 | per couple set | 4 | 8–10 wks |
| wedding-kente-set | Wedding Kente Set — Bride & Groom | Engagement & Wedding | Ceremony | 6,000 | per couple set | 3 | 8–10 wks |
| graduation-stole | Graduation Stole | Graduation | Graduation | 850 | each | 20 | 3–5 wks |
| graduation-sash | Graduation Sash | Graduation | Graduation | 800 | each | 20 | 3–5 wks |
| kente-shawl | Kente Shawl | Accessories | Classic | 900 | each | 15 | 6–8 wks |
| kente-fabric-2yards | Kente Fabric — 2 Yards | Kente Cloth | Classic | 1,000 | per 2-yard piece | 10 | On enquiry |
| female-slit-kaba | Female Slit & Kaba Set (3-piece) | Female Cloth | Ceremony | 4,200 | per 3-piece set | 5 | 6–8 wks |
| baby-christening-cloth | Baby Christening Cloth | Ceremony | Ceremony | 1,200 | each | 8 | 3–5 wks |
| royal-regalia-asasia | Royal Regalia — Asasia (Heavy Double-Weave) | Royal Regalia | Royal | 9,500 | per cloth | 2 | 8–10+ wks |
| ready-classic-cloth | Ready-to-Ship Classic Cloth | Ready-to-Ship | Classic | 1,800 | per 6-yard cloth | 7 | Ships in 1–2 days |
All prices PLACEHOLDER (Eric's real price list pending). Photos: Pexels stand-ins from
Phase 3 §7 (female-slit-kaba → product-kumasi-queen.jpg; baby-christening-cloth →
occasion-family.jpg; royal-regalia-asasia → product-royal-gold.jpg; ready-classic-cloth →
product-classic.jpg). "Ready-to-ship" is the ONLY returnable category (7 days, unused).

## B2. CUSTOMIZER PATTERNS — 6 (for the studio; each has recolourable regions)
Adwinasa, Sika Futuro, Emaa Da, Obaakofo Mmu Man, Fathia Fata Nkrumah, Oyokoman.
Each pattern: 3 recolourable regions (warp stripes, weft blocks, motif), rendered as an
SVG strip pattern in the studio (real artwork files come from Eric; the SVG previews are
clearly labelled "preview — not a colour-matched proof; accuracy depends on supplied
artwork quality"). Quick-pick palettes are admin-configured (gold/red/green/black +
6 more). Studio tools: interactive spectrum, shade/saturation/brightness picker, HEX
input, RGB view + entry, multiple colours per region, named combinations (create/compare/
switch), side-by-side compare, live preview on fabric, edit before submit.

## B3. NEW PAGES (in addition to Phase 3 §4)
- `/customize` — design gallery (6 patterns, categories, previews, "customization needs a
  registered account or approved verified access" note; guests see "purchase only" + register CTA).
- `/customize/[designId]` — the studio (spectrum/picker/combinations/compare/preview; submit
  gated by server-side entitlement check; draft save does NOT consume entitlement).
- `/auth/login`, `/auth/register`, `/auth/forgot` — email + password; reset via demo token
  (logged, not emailed in demo). Demo logins on the pages.
- `/dashboard` — 9 sections: 1 Overview, 2 Profile, 3 My Orders, 4 My Consultations,
  5 My Customizations, 6 My Submitted Designs, 7 Additional Requests, 8 Payment History,
  9 Notifications. Status strip always visible: customization Available / In Progress /
  Submitted / Entitlement Used / additional request Pending–Approved–Rejected / payment required.
- `/book` — consultation booking (date + time slots from admin availability; unavailable
  slots unbookable; optional design choice; booking reference BK-YYYY-XXXXXX; statuses:
  Pending Confirmation → Confirmed → Rescheduled → Completed → Cancelled).
- `/customer` — guest order lookup by reference + verification (email or phone match).
- `/admin` — see B4. `/terms` — see Phase 3 §4.9.

## B4. ADMIN DASHBOARD (priority surface — Darren, 9 Dec 2026)
Layout: left sidebar (Overview, Customers, Products, Consultations, Customizations,
Orders, Payments, Design & Security, Reports, Settings, Audit Log) + top bar (role badge,
admin name, sign out). Every module: search/filter, table, detail drawer/page, full CRUD.
- **Overview:** summary cards (registered + guest customers; total orders, sales, revenue;
  pending + completed orders; pending/successful/failed payments; bookings + upcoming;
  pending + completed customizations; pending + approved additional requests; active + used
  entitlements) — each card links to its module; charts (orders + revenue by month, simple
  bar chart) + date-range filter; recent activity (transactions, orders, registrations,
  upcoming consultations); action queue (pending admin actions: bookings to confirm,
  requests to review, payments to verify, orders to dispatch).
- **1 Customers:** registered + guest list, search/filter, profile view (orders, payments,
  consultations, customizations, designs), entitlement status, suspend/restrict account.
- **2 Products & fabric:** full CRUD products/categories/collections/patterns/variations/
  colours/prices/stock/availability/descriptions/images; fabric design upload + quick-pick
  palettes; original-artwork upload to protected storage (never public).
- **3 Consultations:** availability calendar (create dates + time slots), booking overview
  (all 5 statuses), requirements, internal notes, confirm/reschedule/cancel.
- **4 Customizations:** all submissions + designs + colour selections + previews; status
  tracking; approve/reject submissions where applicable; entitlement management (activate/
  revoke, usage history); additional requests review (approve/reject + reason + payment
  required flag + grant additional entitlement after approval/payment).
- **5 Orders:** all/guest/registered by status (pending, processing, completed, cancelled);
  detail + delivery info + reference tracking; status updates; customer communication note.
- **6 Payments:** successful/failed/pending + references; per-customer records; order vs
  customization payments; verification + reconciliation info; simulated Paystack verify.
- **7 Design & security:** protected assets list, original artwork, preview images,
  watermark config (on/off, text), access permissions, security-sensitive activity log +
  admin audit records.
- **8 Settings:** website content, business + contact info, payment settings (Paystack test
  key, provider), consultation availability defaults, notification settings, customer
  account settings, customization rules, entitlement policies, security settings — ALL
  Section 31 pending rules as configurable settings (see B7).
- **Reports:** 10 areas (sales + revenue; orders; registrations; guest vs registered;
  consultation bookings; customization activities; entitlement usage; additional requests;
  payment transactions; product performance) with date filters + CSV export.
- **Audit log:** every sensitive action with identity + timestamp + details (account
  changes, payment actions, customization approvals, entitlement activation, product
  changes, design asset management, security config changes).

## B5. ROLES & PERMISSIONS (server-side, proposal default matrix; configurable by Super Admin)
| Module | Super Admin | Product/Content Mgr | Order Mgr | Consultation Mgr | Customization Mgr |
|---|---|---|---|---|---|
| Overview | full | view | view | view | view |
| Customers | full | — | view | view | view |
| Products & fabric | full | full | — | — | view |
| Consultations | full | — | — | full | — |
| Customizations + entitlements | full | — | — | — | full |
| Orders | full | — | full | — | — |
| Payments | full | — | view | — | view |
| Design & security | full | view | — | — | view |
| Reports | full | view | view | view | view |
| Settings | full | — | — | — | — |
| Audit log | full | — | — | — | — |
| Roles & permissions config | full | — | — | — | — |
Enforcement: server-side in every route handler + server component (never hidden buttons);
denied → 403 + audit entry. Demo admin accounts (password `kwadat-demo-2026`, changeable in
Settings — demo only): super@kwadat.local (Super Administrator), content@kwadat.local
(Product/Content Manager), orders@kwadat.local (Order Manager), consult@kwadat.local
(Consultation Manager), custom@kwadat.local (Customization Manager).

## B6. DATA MODEL (collections in the server store)
products, categories, collections, patterns (designs), colours/palettes, customers
(registered + guest records), admins (+ roles + permissions), orders, payments,
customizations (sessions + submitted designs + combinations), entitlements (+ usage
history), additionalRequests, bookings (+ availability slots), notifications,
settings, auditLog, sessions. Order refs KK-YYYY-XXXXXX; booking refs BK-YYYY-XXXXXX;
customization refs CU-YYYY-XXXXXX; payment refs PAY-YYYY-XXXXXX; entitlement IDs EN-XXXX.

## B7. CONFIGURABLE SETTINGS (Section 31 pending rules — defaults, never hard-coded)
- guestCustomization: "purchase only — customization needs registered account or approved
  verified access" (fixed rule + note).
- selfServicePaymentPoint: "before entitlement activation" (default; step 9 of Journey C).
- draftSavingConsumesEntitlement: false.
- consultationFee: 0 at booking (configurable amount).
- entitlementExpiry: off (configurable days).
- additionalCustomizationFee: 0 / off (configurable amount).
- consultationRequired: optional (configurable per customization).
- freePreviews: true.
- notificationChannels: email demo/logged; WhatsApp configurable (off in demo).

## B8. FIVE CUSTOMER JOURNEYS (must all work end to end)
A. Standard guest purchase (8 steps). B. Registered customer purchase (8 steps).
C. Self-service customization (10 steps). D. Consultation-assisted customization (11 steps).
E. Additional customization (8 steps).

## B9. DATA LAYER DECISION (ADR-001, 9 Dec 2026)
**Decision:** file-backed JSON store (`data/db.json`) behind a server-only repository
module (`src/lib/db.ts`): in-memory cache + atomic write (tmp file + rename), per-collection
CRUD helpers, audit writer. All reads/writes go through Next.js route handlers, server
actions or server components — the store module is never imported by client components.
**Why:** demo-friendly (no paid services, no native modules, no external DB to provision);
the proposal needs server-side persistence + server-side entitlement enforcement, which
localStorage cannot provide; a single JSON file is inspectable, seedable and resettable.
**Trade-offs:** no concurrent-write guarantees beyond a write queue (fine for a demo);
no SQL queries (collections are filtered in code); must be replaced by Postgres (or
similar) before production — the repository interface is shaped so the swap is localised
to `db.ts`. **Entitlement enforcement is server-side in route handlers** (check + consume
in one recorded step, audit-logged); the client never decides entitlement state.
**Auth:** scrypt password hashing (node:crypto, no extra dep); sessions stored server-side
in the store; httpOnly cookie `kk_session`; server-side permission checks on every admin
route. **Payments:** Paystack test/placeholder (`pk_test_XXXXXXXXXXXXXXXX`), simulated
verification endpoint labelled demo; a browser redirect is NEVER proof of payment.
**Design protection:** originals live in `data/protected/` (not in `public/`); previews
served only via an authorized API route with watermark + right-click deterrent on the
preview component + honest note that screenshots cannot be prevented.

## B10. LOGO KIT INSTALL + LAYOUT WIRING (9 Dec 2026)
- Kit source: `assets/logo-kit/` (27 files; zip `assets/kwadat-kente-logo-kit.zip`).
  Installed: `public/logo/` (14 files), `public/icons/` (7 files),
  `public/og-image.png`, `public/site.webmanifest`, `src/components/Logo.tsx`.
- `app/layout.tsx` MUST carry (scaffold step applies this — the file does not exist yet):
  - `metadata.icons`: `{ icon: "/icons/favicon.ico", apple: "/icons/apple-touch-icon.png" }`
    (Next also serves `/icons/favicon-32x32.png` via the icons folder; the .ico is the default).
  - `metadata.manifest`: `"/site.webmanifest"`.
  - `metadata.openGraph`: title "Kwadat Kente Gallery Ltd. — Authentic Handwoven Ghanaian Kente",
    description per the manifest, `images: [{ url: "/og-image.png", width: 1200, height: 630 }]`,
    `type: "website"`, locale `en_GH`.
  - `metadata.twitter`: `card: "summary_large_image"`, same title/description, `images: ["/og-image.png"]`.
- Header, footer and admin login use `<Logo />` from `src/components/Logo.tsx`:
  header `width={68}` (height auto 56); footer `variant="white" width={96}`; admin login
  `width={180}`. Mark variant only for favicon/avatar/small spaces.
- Do NOT re-trace or redraw the logo (no SVG exists); PNGs are the source.
