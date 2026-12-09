# Kwadat Kente Gallery — API Contract (demo)

Base: `/api`. All JSON. Auth: `kk_session` httpOnly cookie (customer or admin).
Customer endpoints need a customer session unless marked public. Admin
endpoints need an admin session + the module permission from `src/lib/auth.ts`
(`super-admin` has full everywhere; others per the proposal default matrix).
Denied → `403 { error }`. Not found → `404 { error }`. Validation → `400 { error }`.

## Public (no auth)
- `GET /api/products?category=&collection=&q=` → `{ products: Product[] }` (active only)
- `GET /api/products/[id]` → `{ product }`
- `GET /api/patterns` → `{ patterns: Pattern[], palettes: Palette[] }`
- `GET /api/patterns/[id]` → `{ pattern, palettes }`
- `GET /api/settings/public` → `{ business, content, customization: { freePreviews, guestCustomization } }`
- `POST /api/enquiries` `{ name, contact, subject, message }` → `{ waUrl }` (stored + wa.me link returned)
- `GET /api/orders/track?ref=KK-YYYY-XXXXXX&email=` → `{ order }` — guest lookup; the
  `email` (or phone via `phone=`) must match the order's contact, else 404.
- `POST /api/bookings/availability` `{ date }` → `{ slots: AvailabilitySlot[] }` for that date
- `POST /api/auth/register` `{ name, email, phone, password, address? }` → `{ customer }` (sets session cookie; creates entitlement `not-activated`)
- `POST /api/auth/login` `{ email, password }` → `{ user, userType }` (customer or admin — one login form, role detected)
- `POST /api/auth/logout` → `{ ok: true }`
- `POST /api/auth/forgot` `{ email }` → `{ ok: true, demoToken }` — demo: token is returned + logged, NOT emailed
- `POST /api/auth/reset` `{ email, token, password }` → `{ ok: true }`

## Orders & payments (public create, customer-owned read)
- `POST /api/orders` `{ items: [{productId, colourway, pattern, length, quantity}], customerName, customerEmail, customerPhone, deliveryAddress, deliveryArea, paymentMethod, termsAccepted: true, customerId? }`
  → `{ order, payment }`. Creates order (status `pending`, productionStage `Received`)
  + a `pending` payment for the 70% deposit. `termsAccepted` must be true.
  Server computes all money — never trust client totals.
- `GET /api/orders/[ref]` → `{ order, payments }` (customer must own it or be admin; guests use /track)
- `POST /api/payments/simulate` `{ paymentId, outcome: "success" | "failed" }` → `{ payment, order? }`
  DEMO ONLY — simulates the Paystack callback + **server-side verification**.
  Success: payment `successful` + `verified: true`; order `processing` (deposit paid),
  entitlement activated when purpose is customization. Failed: payment `failed`,
  order stays `pending`. A browser redirect is NEVER proof of payment — only this
  server verification flips state.
- `GET /api/payments/[id]` → `{ payment }` (owner or admin)

## Customer (session required)
- `GET /api/me` → `{ customer, entitlement, stats }`
- `PATCH /api/me` `{ name?, phone?, address? }` and `POST /api/me/password` `{ current, next }`
- `GET /api/me/orders` → `{ orders }` (own only)
- `GET /api/me/consultations` → `{ bookings }`
- `GET /api/me/customizations` → `{ customizations, entitlements }`
- `GET /api/me/designs` → `{ customizations }` (submitted designs)
- `GET /api/me/requests` → `{ requests }`
- `GET /api/me/payments` → `{ payments }`
- `GET /api/me/notifications` → `{ notifications }`
- `POST /api/me/notifications/[id]/read` → `{ ok: true }`

## Bookings (customer session; guests may book with contact details)
- `POST /api/bookings` `{ date, time, requirements, designId?, customerName?, customerEmail?, customerPhone? }`
  → `{ booking }`. Slot must exist + be available, else 400. Ref `BK-YYYY-XXXXXX`.
- `GET /api/bookings/[ref]` → `{ booking }` (owner or admin)

## Customizations (customer session; SERVER-SIDE entitlement enforcement)
- `GET /api/customizations` → `{ customizations, entitlement }` (own)
- `POST /api/customizations` `{ patternId }` → `{ customization }`
  Requires entitlement status `available` or `in-progress` (any `used`/`revoked`/
  `expired` → 403 with `code: "entitlement"`). Creates an
  `in-progress` session and moves the entitlement to `in-progress`.
  `not-activated` → **402** with `{ error, paymentRequired: true, customization, entitlement, fee }`:
  the server creates a `draft` session (drafts never consume an entitlement) so
  the fee payment has something to attach to; pay via
  `POST /api/customizations/[id]/pay`, verify via `/api/payments/simulate`,
  then open the session again.
- `PATCH /api/customizations/[id]` `{ colours?, combinations?, activeCombinationId? }`
  → `{ customization }` — saving a draft NEVER consumes the entitlement.
- `POST /api/customizations/[id]/submit` → `{ customization, entitlement }`
  Server re-checks the entitlement in the same mutation: must be `available` or
  `in-progress`; on success the customization becomes `submitted` and the
  entitlement becomes `used` in ONE recorded step + audit entry. Double-submit
  returns 409.
- `POST /api/customizations/[id]/pay` `{ method }` → `{ payment }` — creates the
  customization payment (GH₵500 demo access fee from settings; if the fee is 0 the
  entitlement activates directly). Then use `/api/payments/simulate` to verify.
- `GET /api/customizations/[id]` → `{ customization }` (owner or admin)

## Additional requests (customer session)
- `POST /api/additional-requests` `{ customizationId?, description }` → `{ request }`
  Only when the customer's entitlement is `used` (else 400).
- `GET /api/additional-requests` → `{ requests }` (own)
- `POST /api/additional-requests/[id]/pay` `{ method }` → `{ payment }` (when status
  is `awaiting-payment`); then `/api/payments/simulate` verifies → request becomes
  `payment-confirmed` and admin grants the entitlement.

## Admin (`/api/admin/*` — admin session + module permission)
- `GET /api/admin/overview` → `{ cards, monthly: [{month, orders, revenue}], recent, queue }`
- `GET /api/admin/products` (+ `POST` create) · `GET|PATCH|DELETE /api/admin/products/[id]`
- `GET /api/admin/categories` (+ POST) · `DELETE /api/admin/categories/[id]` (same for `/collections`)
- `GET /api/admin/patterns` (+ POST) · `PATCH|DELETE /api/admin/patterns/[id]`
- `GET /api/admin/palettes` (+ POST) · `DELETE /api/admin/palettes/[id]`
- `GET /api/admin/customers?guest=&q=` · `GET /api/admin/customers/[id]` · `PATCH /api/admin/customers/[id]` `{ status }` (suspend/restrict)
- `GET /api/admin/orders?status=&q=` · `GET|PATCH /api/admin/orders/[id]` `{ status?, productionStage?, note? }`
- `GET /api/admin/payments?status=&purpose=` · `POST /api/admin/payments/[id]/verify` (re-run simulated verification)
- `GET /api/admin/bookings?status=` · `POST /api/admin/bookings` (create availability slot) · `PATCH /api/admin/bookings/[id]` `{ status?, date?, time?, internalNotes? }` · `DELETE /api/admin/bookings/[id]` (slot only)
- `GET /api/admin/customizations` · `PATCH /api/admin/customizations/[id]` `{ status?, adminNote? }` (approve/reject submission)
- `GET /api/admin/entitlements` · `PATCH /api/admin/entitlements/[id]` `{ action: "activate" | "revoke", note? }`
- `GET /api/admin/additional-requests` · `PATCH /api/admin/additional-requests/[id]` `{ action: "approve" | "reject", adminComment?, paymentRequired?, paymentAmount? }` — approve with payment → status `awaiting-payment`; approve without → grants entitlement immediately (status `activated`); reject → `rejected`.
- `POST /api/admin/additional-requests/[id]/grant` — grants the new entitlement (used after payment confirmed; status → `activated`).
- `GET /api/admin/design-assets` · `POST /api/admin/design-assets` (metadata only in demo) · `PATCH /api/admin/design-assets/[id]`
- `GET /api/admin/audit` → `{ entries }` (newest first)
- `GET /api/admin/reports?type=sales|orders|registrations|guest-vs-registered|bookings|customizations|entitlements|requests|payments|products&from=&to=&format=json|csv` → `{ rows }` or CSV download
- `GET /api/admin/settings` · `PUT /api/admin/settings` (whole settings object; super-admin only)
- `POST /api/admin/reset-demo` (super-admin only) → re-runs the seed, `{ ok: true }`

## Protected previews
- `GET /api/protected/preview?asset=<id>` — admin or owning customer only; serves the
  preview image with the watermark flag; originals under `data/protected/` are NEVER
  served publicly (the route reads them server-side only for admin download with audit).

## Shared UI contracts (for the builders)
- Money: always render with `ghs()` from `src/lib/format.ts` (GH₵, no decimals).
- Cart: client-side state in `localStorage` key `kk_cart` (array of
  `{productId, name, colourway, pattern, length, quantity, unitPrice}`); admin never
  reads localStorage — orders come from the server.
- Modals: Esc / backdrop / × close, focus trap, full-screen sheet on mobile
  (`.modal-sheet` class in globals.css), `aria-modal` + heading, background scroll lock.
- Toasts: simple `window.dispatchEvent(new CustomEvent("kk-toast", {detail:{message}}))`
  or a minimal local toast state — keep it in one tiny module `src/components/Toast.tsx`.
- Demo banner: every page that shows demo/simulated behaviour carries the line
  "Demo — prices, payments and data are placeholders" (small, muted, footer or banner).
