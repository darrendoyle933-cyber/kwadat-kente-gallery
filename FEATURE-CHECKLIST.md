# Kwadat Kente Gallery Ltd. — Full Feature Checklist (Demo Build)

Source: Nosyra Digital Revised Proposal & Expanded Scope of Work, 13 Nov 2026
(supplements Invoice NSD-2026-KK01, 5 Nov 2026). Re-read in full 9 Dec 2026.
Also see KWADAT-TERMS-AND-CONDITIONS.md (client T&Cs, 30/11/2026) for production
timelines, deposit, shipping and returns — that file is the authority for those.

## Build mode (Darren, 9 Dec 2026)

- **ALL features below are built — original scope AND expanded scope, all 9 phases.**
- **Demo for now.** No domain purchase, no hosting purchase. Paystack in test/
  placeholder mode; payments simulated and clearly labelled demo.
- **CRUD first.** Every management area must actually create, read, update and
  delete records — admin and customer flows must work end to end.
- **Prefilled demo data.** The demo ships with realistic data already in it
  (see "Demo data" below). Nothing is empty on first open.
- Demo prices/names are placeholders to be replaced by Eric's real price list
  and product photos. Record every placeholder in README / CLIENT-CONTENT-CHECKLIST.md.
- Logo: REAL logo received 9 Dec 2026 (extracted from Kwadat's WhatsApp Business
  profile; full kit in `assets/logo-kit/logo/` — black, transparent, white, standalone
  mark, favicon). Use it in header, footer, favicon and admin login. The web logo
  hunt is closed.
- Pending business rules (proposal Section 31) use the proposed starting points
  as **configurable defaults** — build the setting, do not hard-code the answer.

## A. Corporate website (Original)

- [ ] Homepage — brand-led, featured collections, clear routes to browse /
  customize / purchase / book a consultation
- [ ] About & company story (from client-supplied content; draft until Eric supplies)
- [ ] Services & offerings
- [ ] Product & collection showcase linking to the catalogue
- [ ] Contact page + form (submissions delivered to kwadat.kente@gmail.com)
- [ ] WhatsApp enquiry integration (wa.me/233594064096)
- [ ] Responsive layouts (mobile / tablet / desktop)
- [ ] Basic on-page SEO (titles, meta descriptions, headings, image descriptions)
- [ ] Terms & Conditions page — full text from KWADAT-TERMS-AND-CONDITIONS.md
- [ ] Shipping & returns info on product/checkout pages (production timelines,
  70% deposit, balance before dispatch, local 1–4 days, international 4–7 days)

## B. E-commerce platform (Original)

Customer-facing:
- [ ] Catalogue + collections (categories, fabric collections)
- [ ] Product pages (description, pricing, images)
- [ ] Variation selection — patterns, design styles, colour variations, quantities,
  add to cart; chosen configuration submitted with the order
- [ ] Cart + checkout — cart review, customer + delivery info, order submission
- [ ] Order confirmation with order reference (format KK-YYYY-XXXXXX)
- [ ] Order reference lookup (guest tracking, Section 10)

Admin-facing:
- [ ] Product & variation management — add/edit/deactivate products; categories,
  collections, patterns, variations, colours, prices, stock, availability,
  descriptions, images
- [ ] Order management — view orders, update statuses, review delivery info,
  track references
- [ ] NOTE: ordinary product purchases never use the customization entitlement.

## C. Product catalogue & fabric management (Original)
- [ ] Full CRUD for products, categories, collections, patterns, variations,
  colours, prices, stock (see B admin-facing; this is the same module, listed
  as its own deliverable in the proposal)

## D. Advanced fabric customization (Expanded)
- [ ] Design selection — browse collections, design categories, individual
  design previews, available customization options
- [ ] Customization interface — open a fabric pattern, apply colours, live preview
- [ ] Compare colour combinations side by side
- [ ] Modify & review final design before submitting
- [ ] Submit final design for production
- [ ] Preview-accuracy note shown: preview is a guide, not a colour-matched
  proof; accuracy depends on supplied artwork quality

## E. Colour spectrum & picker (Expanded) — all 13 capabilities
- [ ] 1. Interactive colour spectrum (select directly)
- [ ] 2. Advanced picker (shade, saturation, brightness)
- [ ] 3. Visual colour palette
- [ ] 4. Custom colour selection (any colour, not only presets)
- [ ] 5. HEX input
- [ ] 6. RGB values (view + enter)
- [ ] 7. Predefined quick-pick colours (admin-configured)
- [ ] 8. Real-time preview as colours change
- [ ] 9. Multiple colour selection (different parts of a pattern)
- [ ] 10. Combination management — create, name, compare, switch combinations
- [ ] 11. Preview on fabric
- [ ] 12. Edit before submission
- [ ] 13. Colour value display for each chosen colour

## F. Customer registration & accounts (Expanded)
- [ ] Register, log in, log out, reset forgotten password
- [ ] Profile — view + update personal/contact info, password management
- [ ] Records — orders, payment records, consultation bookings, customization
  history, submitted designs
- [ ] Status tracking — customization submissions + additional requests
- [ ] Submit additional customization requests (Section 18)
- [ ] Notifications (Section 23)
- [ ] Secure password hashing, managed sessions, server-side permission checks

## G. Guest checkout (Expanded)
- [ ] Purchase without an account (full name, email, phone, delivery info)
- [ ] Verified payment before order confirmed (same as registered)
- [ ] Unique order reference per order; order confirmation
- [ ] Secure guest order tracking with verification
- [ ] Admin sees guest purchases alongside registered orders
- [ ] Guest can create an account after purchase and claim earlier orders
- [ ] Safeguards: guest checkout never bypasses payment verification, order
  validation, design protection or entitlement restrictions

## H. Customer dashboard (Expanded) — all 9 sections
- [ ] 1. Account Overview — activity summary + current customization status
- [ ] 2. My Profile
- [ ] 3. My Orders — history, status, references
- [ ] 4. My Consultations — references, dates, times, statuses
- [ ] 5. My Customizations — current + past sessions and statuses
- [ ] 6. My Submitted Designs
- [ ] 7. Additional Customization Requests — with review outcome + payment reqs
- [ ] 8. Payment History — orders, customization, additional-customization
  payments with references + statuses
- [ ] 9. Notifications
- [ ] Dashboard clearly shows: customization available / in progress / submitted /
  entitlement used / additional request pending-approved-rejected / payment required

## I. Consultation booking & scheduling (Expanded)
Customer:
- [ ] Open booking from website or customer dashboard
- [ ] Choose an available date + time (unavailable slots cannot be booked)
- [ ] Enter contact info, describe requirements, optionally choose a fabric design
- [ ] Submit — unique booking reference + confirmation; view status any time
Admin:
- [ ] Create available dates, configure time slots, manage availability calendar
- [ ] View all bookings, customer info, requirements
- [ ] Confirm, reschedule or cancel; update status; add internal notes
Statuses (5): Pending Confirmation → Confirmed → Rescheduled (if needed) →
Completed → Cancelled (any stage)
- [ ] Notifications: new booking, confirmation, rescheduling, cancellation,
  upcoming-consultation reminders
- [ ] No payment at booking unless consultation fees are approved (none in demo)

## J. Self-service customization workflow (Expanded) — 14 steps
Visit → browse designs → select design → open interface → select colours →
spectrum/picker → preview → review → applicable payment → payment verified →
entitlement activated → submit authorized customization → submission + usage
recorded → confirmation received.
- [ ] Payment verified with provider on the server before entitlement activation
  (demo: simulated verification, labelled demo)
- [ ] Payment point configurable (Section 13)

## K. Consultation-assisted workflow (Expanded) — 16 steps
Register/access → select design → book consultation → select date/time → submit
booking → admin confirms → consultation takes place → business reviews
requirements → customization + payment confirmed → payment instructions/link
sent → customer pays → gateway verifies → system confirms payment →
entitlement activated → authorized customization → final design submitted.
- [ ] No payment forced at booking unless fees approved

## L. Payment & transaction management (Mixed)
- [ ] Payment initiation from checkout, or from payment link/instruction after
  consultation
- [ ] One provider: Paystack (MTN/Telecel/AirtelTigo MoMo + card, GHS settlement);
  Hubtel is the alternative. Demo = test/placeholder credentials, simulated
  verification, clearly labelled.
- [ ] Server-side transaction verification before order confirmed / entitlement
  activated. A browser redirect is NEVER proof of payment.
- [ ] Success / failed / pending handling — each updates order or entitlement
  state, notifies customer, visible to admin
- [ ] Every payment carries a reference + tracked status
- [ ] Customization + additional-customization payments tracked separately from
  order payments
- [ ] Customer payment history (dashboard)
- [ ] Admin monitoring — successful/failed/pending, references, verification,
  monitoring + reconciliation info
- [ ] Payment testing before payments enabled (demo: test flows exercised)

## M. One-time customization entitlement (Expanded)
Lifecycle (8): account/verified access → pathway chosen → consultation +
payment requirements met → one entitlement activated → interface opened →
design previewed → final design submitted → entitlement marked USED.
Statuses (7): Not Yet Activated, Available, In Progress, Submitted, Used,
Expired (only if expiry policy configured), Revoked by Administrator.
Backend enforcement (server-side, database records — never hidden buttons):
- [ ] Each final submission checked against entitlement status on the server
  and consumes it in one recorded step
- [ ] A Used entitlement cannot open a new customization session
- [ ] Every request checked against the session/entitlement owner
- [ ] Entitlement state in the database, not the browser session (no bypass by
  logging out/in)
- [ ] Activation tied to verified payment/approval; cannot repeat for same event
- [ ] Server-side validation on every request, including direct API requests
- [ ] Entitlement changes limited to authorized roles, recorded in activity log
- [ ] Complete usage history retained per entitlement
- [ ] Browsing / selecting a design / previewing NEVER consumes the entitlement
- [ ] Saving a draft does NOT consume it (proposed starting point; configurable)

## N. Additional customization approval (Expanded)
Customer:
- [ ] Log in → attempt another customization → system finds entitlement Used →
  additional-request option shown → describe the change → submit → admin
  notified → customer tracks the request
Admin:
- [ ] View requests; review previous designs + new requirements
- [ ] Approve or reject with comments recording the reason
- [ ] Specify whether additional payment is required
- [ ] Activate additional entitlement after approval (+ confirmed payment where
  applicable)
Request statuses (6): Pending Review → Approved or Rejected → Awaiting
Payment → Payment Confirmed → Additional Customization Activated → Completed
- [ ] Approval NEVER creates unlimited access — every additional entitlement is
  explicitly granted + recorded

## O. Design protection & security (Expanded)
- [ ] Private storage of original high-resolution artwork (never public)
- [ ] Optimized public previews (reduced size, not originals)
- [ ] Server-side authorization before delivering protected assets
- [ ] Time-limited secure (expiring) URLs where appropriate
- [ ] Hidden file paths; private asset directories not directly reachable
- [ ] Restricted customization sessions (protected resources only inside an
  authorized session)
- [ ] Watermarked previews (selected previews)
- [ ] Image deterrents: disable right-click on selected previews, restrict basic
  image-saving interactions, protected delivery, never expose originals
- [ ] Honest note: screenshots/screen recording cannot be prevented
- [ ] HTTPS/SSL; secure password hashing; session management; login protection
- [ ] Input validation + protection against common web vulnerabilities
- [ ] Role-based access control with server-side permission validation
- [ ] Database access protection, security updates, backup + recovery procedures
- [ ] Activity logs (relevant activity)
- [ ] Admin audit records with identity + timestamp + action details for:
  account changes, payment actions, customization approvals, entitlement
  activation, product changes, design asset management, security config changes

## P. Administrator dashboard (Expanded)
Overview:
- [ ] Summary cards — registered customers; guest customers; total orders, sales,
  revenue; pending + completed orders; pending/successful/failed payments;
  consultation bookings + upcoming; pending + completed customizations;
  pending + approved additional requests; active + used entitlements
- [ ] Charts + activity indicators with date-range filters
- [ ] Recent activity — transactions, orders, registrations, upcoming consultations
- [ ] Action queue — pending admin actions requiring attention
Eight management modules:
- [ ] 1. Customer management — registered + guest, search/filter; profiles,
  orders, payments, consultations, customizations, submitted designs;
  entitlement status; suspend/restrict accounts
- [ ] 2. Product & fabric management — add/edit/delete/deactivate products;
  categories + collections; upload images + fabric designs; patterns +
  variations; configure colours + customization options; prices, stock,
  availability, descriptions, previews; upload + protect original artwork
- [ ] 3. Consultation management — calendar, dates + slots; booking overview
  (pending/confirmed/completed/rescheduled/cancelled); requirements, internal
  notes, status updates
- [ ] 4. Customization management — all submissions, designs, colour selections,
  previews; track statuses; review previous customizations; approve/reject
  submissions where applicable; manage entitlements; identify used entitlements;
  review/approve/reject additional requests, grant opportunities, record reasons
- [ ] 5. Order management — all/guest/registered orders by status (pending,
  processing, completed, cancelled); details, delivery info, reference tracking;
  status updates + customer communication
- [ ] 6. Payment management — successful/failed/pending transactions +
  references; customer payment records; order + customization payment statuses;
  verification, monitoring + reconciliation
- [ ] 7. Design & security management — protected assets, original artwork,
  preview images; watermark config; access permissions; security-sensitive
  activity logs + admin activity records
- [ ] 8. Website & system settings — website content, business + contact info;
  payment settings, consultation availability, notification settings; customer
  account settings, customization rules, entitlement policies, security settings

## Q. Roles & permissions (Expanded) — 5 default roles
- [ ] Super Administrator — full access (admins, permissions, settings, products,
  customers, orders, payments, consultations, customization approvals,
  entitlements, reports, analytics)
- [ ] Product / Content Manager — products, designs, collections, variations,
  colours, images, product info
- [ ] Order Manager — view + manage orders, delivery info, update statuses
- [ ] Consultation Manager — bookings, schedules, requirements, statuses
- [ ] Customization Manager — submitted designs, customization + additional
  requests, approve/reject where authorized, approved entitlements
- [ ] Permissions configurable by the Super Administrator (use the proposal's
  default access matrix as the starting point)
- [ ] Sensitive admin actions recorded (identity + timestamp + details)
- [ ] Demo admin accounts for each role, prefilled (see Demo data)

## R. Reports & analytics (Expanded) — 10 report areas
- [ ] Sales performance + revenue
- [ ] Orders (volumes + statuses)
- [ ] Customer registrations
- [ ] Guest vs registered purchases
- [ ] Consultation bookings
- [ ] Customization activities
- [ ] Entitlement usage (active / used / revoked)
- [ ] Additional customization requests
- [ ] Payment transactions
- [ ] Product performance
- [ ] Date filters + export where appropriate

## S. Notifications (Mixed)
Customer notifications: account registration; order confirmation; payment
confirmation + failure; consultation confirmation/rescheduling/cancellation;
customization entitlement activation; customization submission; additional
request received/approved/rejected.
Admin notifications: new customer registration; new order + new guest order;
new payment; new consultation booking; new customization submission; new
additional customization request; relevant payment failures.
- [ ] Email in demo (logged/simulated delivery); WhatsApp only if configured
  (not in demo)

## T. Deployment, hosting, testing & handover (Original + demo rules)
- [ ] Local build gate: npm install + npm run build must pass
- [ ] Testing per proposal Section 32: e-commerce, guest + registered checkout,
  customization + colour picker, consultation booking, entitlements + additional
  approvals, customer account + admin dashboard, payments (simulated), design
  protection, responsive layouts, security checks, performance
- [ ] NO domain or hosting purchase in this demo phase
- [ ] GitHub push + Vercel deploy happen only after the local demo is verified
  AND the Kwadat repo question is resolved (repo does not exist yet — Darren
  to confirm/create; see project notes)

## Five customer journeys (must all work end to end)
- [ ] A. Standard guest purchase (8 steps)
- [ ] B. Registered customer purchase (8 steps)
- [ ] C. Self-service customization (10 steps)
- [ ] D. Consultation-assisted customization (11 steps)
- [ ] E. Additional customization (8 steps)

## Demo data (prefilled — realistic, clearly labelled as demo in README)
- Products: at least 12 across categories (Male full cloth, Female 3-piece
  Slit & Kaba, Graduation stoles, Baby christening cloths, Royal regalia,
  Ready-to-ship pieces) with demo prices in GHS (PLACEHOLDER — Eric to supply
  real prices), names, descriptions, pattern names, colour variations, stock.
- Fabric designs for the customizer: at least 6 patterns with recolourable
  regions + admin quick-pick palettes.
- Customers: at least 6 registered (varied states) + guest orders.
- Orders: at least 10 across statuses (pending, processing, completed,
  cancelled), guest + registered, with KK-YYYY-XXXXXX references.
- Consultations: bookings across all 5 statuses + available slots for the
  next 2 weeks.
- Customizations: submitted designs + sessions across entitlement statuses
  (Available, In Progress, Submitted, Used, Revoked).
- Entitlements: records across all 7 statuses + full usage history.
- Additional requests: across all 6 statuses.
- Payments: successful / failed / pending across orders + customization.
- Notifications: seeded history for customers + admin.
- Admin users: one per role (Super Admin, Product/Content, Order,
  Consultation, Customization) with demo logins recorded in README.
- Activity/audit log: seeded entries.

## Pending business rules (Section 31) — build as configurable settings
- Guest customization: guests purchase only; customization needs a registered
  account or approved verified access.
- Self-service payment point: configurable (default: payment before entitlement
  activation, at step 9 of Journey C).
- Draft saving: does NOT consume entitlement.
- Consultation fee: none at booking (configurable).
- Entitlement expiry: off by default (configurable).
- Additional customization fee: configurable, off by default.
- Consultation requirement: optional unless configured per customization.
- Free previews: yes in demo (browsing/preview never consumes entitlement).
- Notification channels: email (demo/logged); WhatsApp configurable.

## Client content still needed (Section 30) — do not invent
Real product photos, names, descriptions, real prices, categories, fabric
collections/patterns/original design files, colour variations + stock,
customization rules/fees, consultation availability/fees, delivery charges,
shipping/returns policy (T&Cs now supplied), notification preferences,
preferred domain, payment-provider credentials, existing domain/hosting details,
logo, brand colours/fonts, company story. Use clearly-labelled demo stand-ins
until Eric supplies these.
