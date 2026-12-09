# KWADAT KENTE GALLERY — PHASE 3 DESIGN BRIEF (exact build spec)
Nosyra Digital | 9 December 2026 | Project: kwadat-kente-gallery
Status: DRAFT — reference winners section pending (Phase 1 child still running). Everything else is fixed.

## 1. BRAND TOKENS (exact — use these hex values everywhere)

### Light mode (default)
- `--bg` background (warm paper): `#FAF6EF`
- `--surface` cards / panels: `#FFFFFF`
- `--surface-warm` tinted panel: `#F3EBD8`
- `--ink` primary text: `#141210`
- `--ink-muted` secondary text: `#5C554A`
- `--border` hairlines / card borders: `#E4DCCB`
- `--accent` gold (primary CTA, highlights): `#C9A227`
- `--accent-ink` text on gold: `#141210`
- `--accent-deep` deep red (secondary accent, sale/important): `#8C1D18`
- `--green` growth green (success, "in stock"): `#1E5B3C`
- `--danger`: `#8C1D18`

### Dark mode
- `--bg`: `#141210`
- `--surface`: `#201C18`
- `--surface-warm`: `#2A241D`
- `--ink`: `#FAF6EF`
- `--ink-muted`: `#C9BFA9`
- `--border`: `#3A332A`
- `--accent` gold (lightened for contrast on dark): `#D9B84A`
- `--accent-deep`: `#C0453D`
- `--green`: `#3D8A63`

### Kente strip (decorative motif, never a photo substitute)
Four vertical strips, in order: gold `#C9A227`, deep red `#8C1D18`, green `#1E5B3C`, near-black `#141210`.
Used as: a 6px top border on the header, a thin divider under section titles, the footer band, and the logo badge.
Palette note: DERIVED from kente cloth, not the client's own — Kwadat has published no brand hex values.
This is stated in the brief, the README and the site footer ("Brand colours derived from kente cloth").

## 2. FONTS (exact pairing)
- Display: **Playfair Display** 700 / 800 — headings, product names, prices, logo wordmark.
- Body: **Inter** 400 / 500 / 600 / 700 — everything else, buttons, labels, forms.
- Loaded via Google Fonts CSS `@import` in `globals.css`. NEVER `next/font/google`, never binary font files.
- Both faces are also FigCraft built-ins, so the FigCraft design renders with the same faces as the code.
- Type scale (desktop): H1 56px/1.05 Playfair 800; H2 36px/1.1 Playfair 700; H3 24px Playfair 700;
  body 16px/1.6 Inter 400; small 14px; caption/eyebrow 12px uppercase, letter-spacing 0.14em, Inter 600.
- Mobile: H1 36px, H2 28px, H3 22px. No text smaller than 12px.

## 3. LOGO MARK (exact — REAL LOGO, supplied 9 Dec 2026)
- Source: extracted from Kwadat's WhatsApp Business profile screenshot (Darren, 9 Dec 2026).
  The web logo hunt is CLOSED — no further searching. No SVG version exists (potrace was not
  available) — the PNGs are the source; do not re-trace or redraw the logo.
- Canonical kit: `assets/logo-kit/` (27 files; zipped at `assets/kwadat-kente-logo-kit.zip`) —
  see `assets/logo-kit/README.md` for the full map.
- INSTALLED (9 Dec 2026): `logo/*` → `public/logo/` (14 files), `icons/*` → `public/icons/`
  (7 files), `social/og-image-1200x630.png` → `public/og-image.png`, `site.webmanifest` →
  `public/site.webmanifest`, `components/Logo.tsx` → `src/components/Logo.tsx`.
- The lockup: a black square mark (stylised K with horizontal kente-weave stripes) over the
  words "KWADAT KENTE". Aspect 144:119 — never stretch. Never recolour the black lockup.
- Usage: header/footer/admin login use `<Logo />` (colour = transparent black on light;
  white variant on dark backgrounds only; mark variant for favicons/avatars/small spaces).
  One fix applied to the kit's component on install: the "colour" variant now uses the
  transparent PNG (`kwadat-kente-logo-transparent-1024.png`) — the white-background PNG
  would show a white box on the warm-paper header (#FAF6EF). White-background PNGs are
  for emails/documents only, never the site.
- Favicon: `public/icons/favicon.ico` (16/32/48) + PNG sizes; Apple touch 180; Android
  192/512; OG image 1200×630 at `public/og-image.png`. `layout.tsx` must link the favicon,
  the manifest and the OG image (see Phase 3B addendum §B10).
- Minimum display width 48px for the lockup. Clear space around the logo: at least the
  height of the mark. The WhatsApp catalogue photos from the same screenshot are
  LOW-RESOLUTION screenshots — do NOT use them as website product images.
  Real product photos still come from Eric.
## 4. PAGES AND SECTIONS (exact order, with content)

### 4.1 Home `/` — title: "Kwadat Kente Gallery — Hand-Woven Authentic Ghanaian Kente Since 1995"
1. **Header** (sticky): logo left; nav — Home, Shop, Services, Our Story, Contact; right — WhatsApp button
   (green, phone icon, "WhatsApp"), cart button with count badge. Kente strip 6px on top edge.
2. **Hero** (split): left — eyebrow "Hand-woven in Accra · Since 1995"; H1 "Authentic Ghanaian kente,
   *woven by hand*, made for your biggest days." (italic on "woven by hand"); sub "Engagement & wedding
   fabric · Graduation stoles & sashes · Worldwide shipping"; CTAs: "Shop the collections" (gold, → /shop)
   + "Start a custom kente" (outline, opens custom enquiry modal). Right — hero photo panel
   `hero-weaving.jpg` (1920×2880 portrait, craftsman at green loom, Accra), full-height, rounded 16px.
3. **Trust strip**: four items, no icons-as-emoji — "Since 1995 · Hand-woven in Accra" / "Authentic, not printed"
   / "Worldwide shipping" / "Pay with MoMo or card".
4. **Featured cloth**: H2 "Featured cloth" + sub "Hand-woven pieces, ready to order." Four product cards:
   Classic Kente Cloth, Royal Kente Cloth, Engagement Kente Set, Wedding Kente Set — each with photo, name,
   short line, price GH₵, "View cloth" button (opens product modal/page).
5. **Why hand-woven**: H2 "Why kente from Kwadat". Three points: (1) "Woven, not printed — every strip is
   woven on the wooden loom, so the pattern runs through the cloth, front and back." (2) "Made for the day —
   engagements, weddings, graduations, durbars." (3) "Your colours, your pattern — choose the dominant
   colourway, pattern and length; every cloth is woven to order." Side photo `loom-closeup.jpg` (1400×933).
6. **Custom kente call-out** (dark red panel): H2 "Your own kente, woven for one occasion." Copy: "Tell us the
   occasion, the colours and the pattern — we weave it for you." CTA "Start on WhatsApp" (opens WhatsApp,
   wa.me/233594064096). Side photo `occasion-family.jpg` (1400×2101 portrait).
7. **Services preview**: H2 "Services". Three cards: Custom weaving / Weddings & engagements /
   Graduation stoles & sashes — each one line + "See services →" (/services).
8. **Story strip**: H2 "Woven in Accra since 1995." Copy: "Kwadat Kente Gallery has woven authentic kente in
   Accra since 1995 — narrow strips on the wooden treadle loom, joined into full cloths that carry the
   occasion. Kente was inscribed by UNESCO in 2024." Photo `hands-weaving.jpg` (1400×933). Link "Read our story →".
9. **Visit strip**: H2 "Visit the gallery". Address, hours, phones, "Get directions" link (Google Maps search
   for "Kwadat Kente Gallery, Teshie-Nungua, Accra") + "Call the hotline 030 295 3627".
10. **Footer**: logo + wordmark; columns — Shop (categories), Gallery (Our Story, Services, Contact,
    Terms & Conditions), Contact (studio 54 Cactus Street, Teshie Nungua Estates, Accra — GPS GZ 027-4626;
    postal P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana; hours Mon–Fri 8am–6pm, Sat 9am–4pm,
    Sun closed; phones +233 594064096 (WhatsApp) and hotline 030 295 3627; email kwadat.kente@gmail.com;
    Instagram @kwadatkente_); kente strip band; bottom line
    "© 2026 Kwadat Kente Gallery Ltd. · Hand-woven in Accra, Ghana · Brand colours derived from kente cloth."

### 4.2 Shop `/shop` — title: "Collections & Shop — Kwadat Kente Gallery"
- H1 "Collections & Shop". Sub: "Every price below is indicative until the gallery confirms its official
  price list." (honest placeholder note, one line, muted.)
- Filters: category pills (All, Kente Cloth, Engagement & Wedding, Graduation, Accessories) + collection
  select (All collections, Classic, Royal, Ceremony, Graduation). Filtering is instant, no page reload.
- Grid: 8 product cards (see §6 for the full list). Card: photo, collection eyebrow, name (Playfair 20px),
  short line, price "GH₵1,500" + unit ("per 6-yard cloth"), "View cloth" button.
- Empty state if a filter matches nothing: "No cloths in this collection yet."

### 4.3 Product detail `/shop/[id]` (page; ordering actions open modals, never a new page)
- Breadcrumb: Shop / Category / Name.
- Left: photo (product photo file from §7), with palette dots underneath (the cloth's colourways).
- Right: collection eyebrow, H1 name, short line, price "GH₵1,500" + unit, stock line ("In stock — 12 woven
  and ready" / "Woven to order"), selectors: Dominant colour (5 colourways), Pattern (from product's list),
  Length (from product's list), Quantity stepper. Buttons: "Add to cart" (gold) + "Ask on WhatsApp" (green,
  opens wa.me with the product name prefilled). Below, a **Production & delivery** block (from the client's own
  Terms & Conditions, effective 30/11/2026 — exact wording in §6.1):
  - Production timeline for THIS garment type (see §6 table).
  - "Production starts only after a 70% deposit AND your written approval of the final design, colour and pattern."
  - "Order 3–4 months ahead of your event. Peak seasons (Dec–Jan, Easter, May–Jul, Nov–Dec) add 1–2 weeks."
  - Shipping: "Accra & Kumasi 1–2 business days · Other regions 2–4 days · Worldwide 4–7 business days
    (DHL Express / FedEx / UPS, tracked). Customs and duties are the buyer's responsibility."
  - "Custom orders are final sale once weaving begins. Ready-to-ship pieces can be returned within 7 days
    if unused. Report defects within 48 hours of delivery with photo/video evidence."
  - Link: "Read the full Terms & Conditions →" (/terms).
  - "Prices are indicative until the gallery confirms its official price list."
- Full description paragraph (from products.json, placeholder wording flagged in §8).

### 4.4 Services / Custom Kente `/services` — title: "Services — Custom Weaving, Weddings & Graduation — Kwadat Kente Gallery"
- H1 "Services". Intro: "Custom weaving, weddings and engagements, graduation stoles and sashes — and
  worldwide shipping on every order."
- H2 "How an order works" — 4 steps: (1) "Choose a cloth or describe your own" (2) "Pick colours, pattern
  and length" (3) "We weave it — every cloth is woven to order" (4) "Pay with MoMo or card, we ship worldwide".
- Three service cards with photos: Custom weaving (`fabrics-market.jpg`), Weddings & engagements
  (`product-celebration.jpg`), Graduation stoles & sashes (`product-accra.jpg`).
- Custom kente form (on-page): occasion select, colours, pattern, length, quantity, name, WhatsApp number —
  submit opens WhatsApp with the details prefilled (no backend in this build). CTA "Start a custom kente".
- Lead-time note: "Woven to order — lead time confirmed when you enquire. A full man's cloth can take up to
  4 months to weave; most orders are far quicker."

### 4.5 Our Story `/about` — title: "Our Story — Kwadat Kente Gallery"
- H1 "Our Story". Copy (short draft — full profile comes from Eric): "Kwadat Kente Gallery has woven
  authentic Ghanaian kente in Accra since 1995. Every cloth starts as narrow strips on the wooden treadle
  loom, woven by hand and joined into a full cloth — the way kente has been made for generations."
- H2 "What we do": hand-woven cloth, engagement & wedding kente, graduation stoles & sashes, custom kente,
  worldwide shipping.
- Craft facts (verified, with sources in design/research/kwadat-branding.md): narrow-band loom, strips
  ~4–5 in wide, 24 strips per full cloth, double-weave man's cloth up to 4 months, UNESCO inscription Dec 2024,
  Ghana registered kente as its first Geographical Indication in 2025.
- Colour meanings strip: Gold — royalty & wealth; Red — blood & sacrifice; Green — growth & renewal;
  Black — maturity & spiritual energy; Blue — peace & harmony; White — purity.
- Photos: `hands-weaving.jpg`, `loom-closeup.jpg`, `festival-accra.jpg` (1400×933).
- No testimonials: none supplied, none invented.

### 4.6 Contact `/contact` — title: "Contact — Kwadat Kente Gallery"
- H1 "Contact us". Left: studio "54 Cactus Street, Teshie Nungua Estates, Accra, Ghana — GhanaPost GPS
  GZ 027-4626"; postal "P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana"; hours
  "Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed"; phones "+233 594064096 (WhatsApp)" and
  "Hotline 030 295 3627"; email "kwadat.kente@gmail.com" (the ONLY email shown anywhere customer-facing);
  Instagram "@kwadatkente_ (13.2k followers)".
  "Get directions" link. Right: H2 "Send an enquiry" — form (name, WhatsApp number or email, subject:
  order / custom kente / visit, message) — submit opens WhatsApp with the enquiry prefilled.
- No map embed (no API key in this build); a "Get directions" link instead.

### 4.9 Terms & Conditions `/terms` — title: "Terms & Conditions — Kwadat Kente Gallery"
- H1 "Terms & Conditions". Sub: "Production, shipping & returns — effective 30 November 2026."
- Full text of the client's own Terms & Conditions document (source:
  `KWADAT-TERMS-AND-CONDITIONS.md`, pasted by Darren 9 Dec 2026), reproduced exactly:
  company details (P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana; studio 54 Cactus Street,
  Teshie Nungua Estates, Accra, GPS GZ 027-4626; kwadat.kente@gmail.com; +233 594064096, 0302953627),
  then Sections 1–6 in order: (1) Handwoven Production Timelines, (2) Customizations, Order Changes &
  Cancellations, (3) Balance Payment & Shipping Timelines, (4) Event Deadlines & Rush Order Policy,
  (5) Returns, Refunds & Exchanges Policy, (6) Contact & Client Support — plus the closing line
  "Payment of a deposit or invoice confirms acceptance of these Terms & Conditions."
- Linked from the footer, from every product page ("Read the full Terms & Conditions →"), and from checkout
  (a checkbox: "I have read and agree to the Terms & Conditions" — required before payment).
- The open questions at the end of the source document are NOT printed on this page — they are content gaps
  for Eric, recorded in CLIENT-CONTENT-CHECKLIST.md §G.

### 4.7 Admin `/admin` (NOT linked from the public site)
- Demo login shown on the page itself: demo email `admin@kwadat.local`, demo password `kwadat-admin`.
  (Demo only — no real auth in this build; real auth is a later phase, not in original scope.)
- Tabs: Products / Orders / Content.
- Products: table of the 8 products — name, category, price (editable), stock (editable), featured toggle.
  "Add product" adds a row (name, category, price, stock). Edits save to the same localStorage the shop reads.
- Orders: table of orders placed through the public flow — reference, customer name, items, total GH₵,
  status (Received → Weaving → Ready → Shipped → Delivered), status action buttons. Empty state:
  "No orders yet — orders placed on the shop appear here."
- Content: editable home hero headline + story paragraph (saved to localStorage, read by the public pages).
  Labelled "Basic content management (original scope)".

### 4.8 Customer view `/customer` (NOT linked from the public site; NOT a full account/dashboard)
- Demo note on the page: "Demo — use order reference KK-2026-000001 after placing a test order, or any
  reference shown on your confirmation screen."
- Lookup: enter order reference (format KK-YYYY-XXXXXX) → shows that order's items, total, status and the
  gallery's contact details. Unknown reference: "We can't find that order — check the reference and try again."
- No login, no accounts, no order history list — that is expanded scope and is NOT built.

## 5. FLOWS (all ordering/checkout as popup modals on the current page)
- **Browse → configure → cart → checkout → confirmation**: product card / product page → "Add to cart"
  (config modal if colour/pattern/length not chosen) → cart modal (line items, quantities, remove, subtotal
  GH₵, "Checkout" button) → checkout modal (form: name, WhatsApp number, email optional, delivery address,
  delivery area select: Accra / Kumasi / Elsewhere in Ghana / Outside Ghana; payment method: MoMo MTN /
  MoMo Telecel / MoMo AirtelTigo / Card — via Paystack; required checkbox "I have read and agree to the
  Terms & Conditions" linking /terms) → order summary showing the **deposit model (client's own T&Cs,
  effective 30/11/2026)**: Order total GH₵X; **Deposit due now: 70% (GH₵Y)** — "Production starts only
  after this 70% deposit AND your written approval of the final design, colour and pattern";
  **Balance due before dispatch: 30% + shipping (GH₵Z + shipping)** — "Kwadat sends photos/videos of the
  finished cloth for verification; the balance plus shipping must be cleared before dispatch";
  plus the plain-language terms lines: "Custom orders are final sale once weaving begins." /
  "Ready-to-ship pieces: return/exchange within 7 days if unused." / "Changes only within 48 hours of
  deposit." / "Cancellation within 48 hours: refund minus a 35% fee. After 48 hours: non-refundable." /
  "Rush orders (1–2 weeks faster): 25–35% fee where available." → "Pay deposit GH₵Y" → Paystack placeholder
  screen (clearly labelled "PAYSTACK — PLACEHOLDER. Live payment is not connected yet. The gallery will
  supply live merchant credentials.") with a "Simulate successful payment (demo)" button and a "Cancel" →
  confirmation modal + confirmation state: order reference KK-YYYY-XXXXXX, items, total, deposit paid,
  balance due, "We've received your order — we will send your design mockup for written approval before
  weaving begins" + WhatsApp button + "Track it" link to /customer. **A browser redirect is NEVER treated
  as proof of payment — server verification is required when the live gateway is connected (comment in code
  + note in README).**
- **Enquiry → WhatsApp**: any "Ask on WhatsApp" / enquiry submit opens wa.me/233594064096 with a prefilled
  message. No backend mail in this build.
- **Admin login → manage**: demo login on /admin → products/orders/content tabs, all edits in localStorage.
- **Customer lookup**: /customer reference input → order status.
- **Modal rules (every modal)**: closes on Esc, backdrop click, and a visible × button; focus trapped inside;
  full-screen sheet on mobile (<640px); labelled with aria-modal and a heading; background scroll locked.

## 6. PRODUCTS — prices exactly as they will appear (ALL PLACEHOLDER — pending Eric's official price list)
Currency GH₵, formatted `GH₵1,500` (Intl.NumberFormat en-GH, no decimals). From products.json (verified static copy).
Production timelines from the client's own Terms & Conditions (effective 30/11/2026).
| id | Name | Category | Collection | Price | Unit | Stock | Production timeline |
|---|---|---|---|---|---|---|---|
| classic-kente-cloth | Classic Kente Cloth | Kente Cloth | Classic | GH₵1,500 | per 6-yard cloth | 12 | 8–10 weeks (male full cloth, 18-strip); female 3-piece Slit & Kaba 6–8 weeks |
| royal-kente-cloth | Royal Kente Cloth | Kente Cloth | Royal | GH₵3,200 | per 8-yard cloth | 6 | 8–10+ weeks (royal / chiefly regalia, heavy double-weave) |
| engagement-kente-set | Engagement Kente Set | Engagement & Wedding | Ceremony | GH₵4,800 | per couple set | 4 | 8–10 weeks (couple order follows the longest timeline) |
| wedding-kente-set | Wedding Kente Set — Bride & Groom | Engagement & Wedding | Ceremony | GH₵6,000 | per couple set | 3 | 8–10 weeks (couple order follows the longest timeline) |
| graduation-stole | Graduation Stole | Graduation | Graduation | GH₵850 | each | 20 | 3–5 weeks |
| graduation-sash | Graduation Sash | Graduation | Graduation | GH₵800 | each | 20 | 3–5 weeks |
| kente-shawl | Kente Shawl | Accessories | Classic | GH₵900 | each | 15 | 6–8 weeks (single-piece cloth — timeline confirmed on enquiry) |
| kente-fabric-2yards | Kente Fabric — 2 Yards | Kente Cloth | Classic | GH₵1,000 | per 2-yard piece | 10 | Timeline confirmed on enquiry (fabric by the piece) |
Every product page also carries the general advice: "Order 3–4 months ahead of your event. Peak seasons
(December–January, Easter, May–July, November–December) add 1–2 weeks." Timelines cover weaving only —
shipping is extra (Accra & Kumasi 1–2 business days; other regions 2–4 days; worldwide 4–7 business days).
Colourways per product (from products.json): Gold dominant / Red dominant / Green dominant / Black dominant /
Multi-colour (subset per product). Patterns: Classic stripes / Bold blocks / Diamond motif / Fine lines (subset
per product). Lengths per product (from products.json). **A third-party listing suggested roughly GH₵800–6,000 —
that is NOT the client's pricing and is never presented as such.**

## 7. IMAGE SLOTS — every slot with its exact verified photo (local files, public/images/)
All real Pexels photos, downloaded locally, HTTP 200 verified, checked by eye. No AI images, no colour blocks.
| Slot | File | Size | Subject (verified by eye) |
|---|---|---|---|
| Home hero (right panel) | hero-weaving.jpg | 1920×2880 portrait | Craftsman at a green loom in Accra |
| Why hand-woven (side) | loom-closeup.jpg | 1400×933 | Loom close-up / weaving detail |
| Custom call-out (side) | occasion-family.jpg | 1400×2101 portrait | Family occasion (celebration wear) |
| Story strip | hands-weaving.jpg | 1400×933 | Hands weaving on the loom |
| About — craft | hands-weaving.jpg | 1400×933 | (reuse) |
| About — loom | loom-closeup.jpg | 1400×933 | (reuse) |
| About — festival | festival-accra.jpg | 1400×933 | Accra festival / celebration |
| Services — custom weaving | fabrics-market.jpg | 1600×1067 | Fabric market display (atmosphere) |
| Services — weddings | product-celebration.jpg | 1000×1500 portrait | Celebration wear |
| Services — graduation | product-accra.jpg | 1000×1500 portrait | Graduation / formal wear |
| Classic Kente Cloth | product-classic.jpg | 1000×1500 portrait | Man in classic kente |
| Royal Kente Cloth | product-royal-gold.jpg | 1000×1500 portrait | Man wrapped in red/yellow/blue kente |
| Engagement Kente Set | product-heritage.jpg | 1000×1250 | Heritage cloth (couple set) |
| Wedding Kente Set | product-kumasi-queen.jpg | 1000×1421 | Queen / bridal kente |
| Graduation Stole | product-elegant.jpg | 1000×1400 portrait | Elegant formal wear |
| Graduation Sash | product-beaded.jpg | 1000×667 | Beaded detail / sash |
| Kente Shawl | product-celebration.jpg | 1000×1500 portrait | (reuse — celebration wear) |
| Kente Fabric — 2 Yards | fabrics-display.jpg | 1600×1067 | Fabric shop display (atmosphere only — never presented as the product itself; caption "Fabric by the piece") |
| Featured cloth cards | same 4 product files as above | — | — |
NOTE: `fabrics-display.jpg` and `fabrics-market.jpg` are wax-print/fabric-shop atmosphere photos, not kente
product imagery — used only where labelled as atmosphere/fabric display, never as a kente product photo.
Product photos are placeholders until Eric sends real product photos (see CLIENT-CONTENT-CHECKLIST.md).

## 8. PLACEHOLDER vs REAL (what Eric still needs to send — see CLIENT-CONTENT-CHECKLIST.md)
- REAL (verified): business facts, contact details (email kwadat.kente@gmail.com ONLY customer-facing —
  Darren confirmed 9 Dec 2026; the older yahoo address appears nowhere customer-facing, only as a one-line
  discrepancy note in this brief's §8 note and the README), studio 54 Cactus Street + GPS GZ 027-4626,
  P.O. Box TN 859, phones +233 594064096 and 030 295 3627, since-1995 story, kente craft facts,
  all 15 photos (Pexels, real), Paystack as the payment provider, GH₵ currency, MoMo + card methods,
  production timelines / deposit model / shipping / returns (client's own T&Cs, effective 30/11/2026),
  REAL LOGO (from Kwadat's WhatsApp Business profile, 9 Dec 2026 — see §3).
- PLACEHOLDER (labelled in data + README + checklist, and with the one-line note on Shop/checkout):
  all 8 product prices; product descriptions (final wording pending Eric); product photos (Pexels stand-ins);
  delivery CHARGES (the amounts,
  not the timelines — timelines are real from the T&Cs); Paystack public key `pk_test_XXXXXXXXXXXXXXXX`;
  domain (Eric's choice); admin demo login (demo only).
  NOTE (discrepancy, internal only): older web listings show the email kwadat1@yahoo.com; the client's own
  T&Cs (30 Nov 2026) give kwadat.kente@gmail.com — gmail is used everywhere customer-facing.
- NOT BUILT (expanded scope, needs separate client-approved quotation): customer accounts/dashboard,
  guest-checkout tracking, consultation booking, colour-picker studio, entitlement system,
  additional-customization approvals, comprehensive admin dashboard, roles/permissions, reports/analytics,
  design-protection system.

## 9. REFERENCE WINNERS (Phase 1)
### Winner 1 — Woven Africa, https://wovenafrica.com/ ⭐ USER-SUPPLIED, PRIMARY REFERENCE
Darren sent it himself (9 Dec 2026); it outranks all self-found references. Full entry in
`design/references/reference-log.md`; screenshot `design/references/woven-africa-home-1440.png`
(local-mirror render — live site unreachable from this machine's Chrome; hero photo did not
load in the mirror, layout/type/structure verified). Next.js site (matches our stack).
**Take:** photo-first full-width hero (serif display + eyebrow + single pill CTA + carousel dots);
heritage storytelling as a core section; mission in three plain blocks; testimonials with
name + city; newsletter capture; gold divider motif; top nav with Shop / Custom / Appointments.
**Avoid:** photo-only hero with no readable headline; story buried below the fold; invented
testimonials. **Scope note:** its stole customizer is a full design tool — Kwadat's customizer
(checklist D/E) is now in scope per the 9 Dec scope update, but gated by the entitlement +
payment rules, not open like theirs. **Do not copy** their copy, photos, logo or exact layout.
### Winner 2 — Hinkro Kente, https://hinkrokente.com/authentic-kente-fabric/ (live niche site, Accra)
Screenshot `design/references/ref-12-hinkro-kente.png`. Closest structural match.
**Take:** shop-by-colour as the primary browse axis (buyers think in colours and occasions,
not SKUs); italic serif headline on a dark ground; gold CTA; occasion-led copy
(weddings/engagements/graduations); search placeholders that teach the vocabulary.
**Avoid:** WhatsApp-only ordering with no cart (Kwadat's edge is a real cart + Paystack);
the dark navy ground (Kwadat: warm near-black + warm paper); image-only product cards with
no price visible above the fold.
### Winner 3 — Daba Kente home, https://www.dabakenteventures.com/ (live niche site)
Screenshot `design/references/ref-17-daba-home.png`. Closest single hero to this brief.
**Take:** photo-first hero with real people wearing the cloth; headline with one gold italic
accent word; single gold pill CTA; GH₵ currency switcher in the header; "search by colour"
as a first-class control.
**Avoid:** the Wix-template chrome (grey nav bar, oversized overlapping logo block, cluttered
top bar); hero type baked into the image (Kwadat: live HTML type over the photo); dead
product pages behind it — keep every linked product live.
### Winner 4 — Industrie Africa, http://www.industrieafrica.com/ (live niche site, now an advisory studio)
Screenshot `design/references/ref-15-industrie-africa.png`.
**Take:** thin letterspaced serif caps over a full-bleed photo; centred wordmark; an
education/resource layer (lexicon, fabric guide, craftsmanship glossary) as a trust builder
— kente patterns have meanings, and meanings sell; announcement bar for one timely message.
**Avoid:** the advisory-studio structure (Kwadat is a shop, not a consultancy); a press-logo
strip Kwadat hasn't earned — do not fake it.
### Winner 5 — Minimal Gallery, https://minimal.gallery (design gallery)
Screenshot `design/references/ref-05-minimal-gallery.png`.
**Take:** the restraint system — near-black ground, one centred serif headline, pill filters,
generous whitespace, image-led cards with a single quiet meta line; the cloth's colour does
the loud work, the chrome stays quiet.
**Avoid:** it is an index, not a store (no price, no CTA, no cart); don't let "minimal"
become empty — every Kwadat section must earn its place with a buying or trust job.
### Winner 6 — Denim Tears Shopify case study, https://www.shopify.com/case-studies/denim-tears (concept winner)
Screenshot `design/references/ref-16-denim-tears-case.png`. (Live store itself blocked by bot
protection — `ref-18-denim-tears-live.png` is the failed capture, kept as evidence.)
**Take:** treat each cloth like a museum piece — provenance (weaver, loom, village), pattern
meaning, occasion — on the product page; an archive/collections structure so past cloths stay
discoverable; story carried across home → product → checkout.
**Avoid:** the headless/Hydrogen complexity is not the lesson; don't build a collage homepage
that hides the shop — the first screen must still let a buyer reach a product in one tap.
### Patterns carried into the design (from the log §21)
Hero: photo-first, full-bleed, one real photo of people wearing the cloth; eyebrow + large
serif headline (one gold italic accent word) + one sub-line + one pill CTA; grade the photo's
lower half so live HTML type reads on mobile. Section order: hero → trust strip → shop by
colour/occasion → featured cloths → heritage/story → custom ceremonial orders → pattern
meanings → real testimonials → newsletter → footer. Cards: image-led, quiet chrome, price in
GH₵ in clean sans. Colour: gold is the single accent; deep red/green rare; colour lives in
the cloth photography and the shop-by-colour filters, never in the chrome. Flow: product
(variants + "what's in the order" + authenticity note) → cart with persistent summary →
single-column mobile checkout (MoMo first, card second, Paystack, GH₵ throughout) →
confirmation + order lookup; WhatsApp is a secondary path only, never the only path.
Full log: `design/references/reference-log.md` (19 entries: 1 user-supplied + 18 self-found;
6 FAILED/PARTIAL captures kept as evidence — Behance 403, MG Kente + Denim Tears live empty
responses, Land-book blank, Awwwards rate-limited, Daba product delisted).

## 10. DEVIATIONS FROM THE WORKFLOW (recorded, not hidden)
- FigCraft: the CLI was missing at first; the official v0.20.0 Linux release was downloaded from GitHub,
  SHA256-verified (OK), extracted and linked as `~/.local/bin/figcraft-cli` (`figcraft-cli 0.20.0`).
  Phase 5 design is done in FigCraft as the workflow requires. (Earlier note in the Phase 0 brief saying
  the CLI "does not exist" is superseded — the CLI now exists on this machine.)
- Skills: the full library (230 skills in ~/workspace/custom-skills/) is now installed; the workflow's skill
  map is followed (router fullstack-master, pipeline preview-demo-pipeline, design figcraft +
  frontend-design + senior-uiux-designer, build next-best-practices + nextjs-app-router-patterns +
  vercel-react-best-practices + tailwind-design-system + typescript-advanced-types, QA web-qa-launch +
  anti-ui-slop + debugging-and-error-recovery). At most 5 skills active per phase.
- Screenshots: no Playwright; headless Chromium at /opt/meta-chromium/chrome for screenshot checks,
  plus FigCraft's own render/export for design frames.
