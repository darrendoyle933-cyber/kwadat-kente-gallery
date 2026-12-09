# Design Reference Log — Kwadat Kente Gallery
Nosyra Digital | 9 December 2026 | Project: kwadat-kente-gallery
Patterns only — never copy images, copy, logos, code or layout wholesale.

## 1. Woven Africa — https://wovenafrica.com/ ⭐ USER-SUPPLIED, PRIMARY REFERENCE
- **Source:** Darren sent it himself (9 Dec 2026). Outranks all self-found references.
- **What it is:** "Woven Africa | Premium Kente & Artisan Marketplace", a Next.js site
  (matches our stack). Screenshot: `woven-africa-home-1440.png` (1440×2400, local mirror
  render via headless Chromium — the live site itself could not be reached from this
  machine's Chrome: ERR_TUNNEL_CONNECTION_FAILED on direct load, so the page was mirrored
  with wget and rendered from file://. The hero photo did not load in the mirror — the live
  hero shows a woman in a kente headwrap per the text fetch; layout, type and structure
  are faithfully rendered).
- **Homepage structure (verified by text fetch + screenshot):**
  - Header: logo left; nav — Shop, Custom Stoles, Bulk Orders, Marketplace, Appointments,
    Info, Foundation; search, cart, account icons right.
  - Photo-first hero carousel: eyebrow "Handwoven Excellence", huge serif display
    "AUTHENTICALLY AFRICAN", one-line sub, pill CTA "Shop Collection", prev/next arrows,
    dot pagination, thin gold divider under the hero.
  - Heritage story: "Preserving 375 years of tradition" — three-generation family enterprise,
    Bonwire (heart of kente weaving).
  - Mission blocks: Empowering Artisans / Sustainable Growth / Global Reach.
  - Stole customizer section: "Create Your Unique Kente Story" — design your own stole.
  - Foundation section (jobs, heritage, next-generation artisans).
  - Customer stories/testimonials with name + city (Accra; London, UK; Toronto, Canada).
  - Newsletter: "Stay woven to your roots" (artisan spotlights, collections, stories, offers).
  - Trusted partners row.
- **Take:** photo-first full-width hero with serif display type + eyebrow + single pill CTA;
  heritage storytelling as a core section (not an afterthought); mission in three plain
  blocks; testimonials with name + city for trust; newsletter capture; gold accent line
  as a divider motif; clear top nav with Shop / Custom / Appointments routes.
- **Avoid:** hero that is all photo with no readable headline; burying the story below the
  fold; testimonial quotes with no name/city (ours: none supplied, so none shown — do not
  invent any); a customizer that lets users design without any payment/entitlement step.
- **Scope note:** Woven Africa's stole customizer is a full custom design tool. Per the
  9 Dec 2026 scope update (FEATURE-CHECKLIST.md), Kwadat's advanced customization + colour
  spectrum/picker (checklist D/E) IS now in scope and is built — with the proposal's
  entitlement + payment rules, which Woven Africa does not show. Do not copy their
  open-customizer flow; Kwadat's customizer is gated by the entitlement lifecycle.
- **Do not copy:** their copy ("AUTHENTICALLY AFRICAN", "Stay woven to your roots", etc.),
  their photos, their logo, or their exact layout. Patterns only.

## 2–19. Phase 1 self-found references (research pass, 9 Dec 2026)

All screenshots 1440×900, in this folder as `ref-NN-<slug>.png`. Status: GOOD = page
rendered; PARTIAL = rendered with a caveat; FAILED = block/error page kept as evidence.
Woven Africa (#1) remains the primary reference.

### Design galleries
- **2. Awwwards — E-commerce gallery** — https://www.awwwards.com/websites/e-commerce/?page=32 — `ref-01-awwwards-ecommerce.png` — FAILED. The award gallery's e-commerce index (6,464 sites, filterable by award, category, tag, tech, country, font, colour). First capture rendered the shell (header, filters, counts) but card images hadn't loaded; the retry returned plain "Forbidden" (rate-limited after repeated hits) and overwrote it. Keep as evidence; the gallery's filter taxonomy is still usable from the text fetch.
- **3. Godly** — https://godly.website — `ref-02-godly.png` — GOOD. Curated "best-looking sites" feed: left nav (Browse/Design/Websites/App Screenshots), filter pills (All/Web/Interface/Branding/Motion…), masonry card grid, sponsored slots, jobs rail.
- **4. SiteInspire** — https://www.siteinspire.com/ — `ref-03-siteinspire.png` — GOOD (retry). Minimal editorial gallery: red-dot wordmark, category links (E-Commerce, Minimal, Fashion, Grid Layout…), two-column site cards with quiet meta lines. First attempt hit a Vercel bot checkpoint; a desktop UA cleared it.
- **5. Land-book** — https://land-book.com/ — `ref-04-landbook.png` — FAILED. Blank white page on both attempts (JS-heavy gallery never rendered in headless). Not usable as a visual reference; listed for completeness.
- **6. Minimal Gallery** — https://minimal.gallery — `ref-05-minimal-gallery.png` — GOOD. Dark near-black gallery: centred serif headline, email capture, pill category filters (E-commerce, Fashion…), three-column card grid of site thumbnails. ⭐ WINNER (see §20).

### Design communities
- **7. Dribbble — Fashion search** — https://dribbble.com/search/fashion — `ref-06-dribbble-fashion.png` — GOOD. Fashion shot index: search bar, related-tag pills (clothing, style, ecommerce, lookbook), Category/Tags/Color/Timeframe filters, Popular sort, four-column shot grid with like/view counts.
- **8. Dribbble — Samuel Oluwadare (OKIKI Atelier author)** — https://dribbble.com/Samskid1223 — `ref-07-dribbble-okiki.png` — GOOD. Nigerian designer's profile: Work/Reviews/Collections/Liked Shots/About tabs, shot grid. The OKIKI Atelier "African Luxury Fashion eCommerce" shot itself sits below the fold; the profile grid is the captured evidence.
- **9. Behance — OOMO AJADI, Luxury Fashion Shopify Website Design** — https://www.behance.net/gallery/251035173/OOMO-AJADI-Luxury-Fashion-Shopify-Website-Design — `ref-08-behance-oomo-ajadi.png` — FAILED. African-heritage luxury fashion Shopify concept (minimalism, neutral palette, editorial layouts, White Oracle Collection, clean product grid) — confirmed real via text fetch, but Behance returned HTTP 400 then 403 ("Access denied") to the headless client twice.
- **10. Behance — Lekrystal George, Traditional Attire E-Com Website** — https://www.behance.net/gallery/239690021/Lekrystal-George-Traditional-Attire-E-Com-Website — `ref-09-behance-lekrystal.png` — FAILED. Premium Nigerian traditional-wear e-commerce concept (hero sliders, best-seller categories, customer photos, lookbooks) — confirmed via text fetch; screenshot attempts returned HTTP 400 / empty response.

### UI flow libraries (checkout / cart / admin flows)
- **11. Mobbin** — https://mobbin.com — `ref-10-mobbin.png` — GOOD (retry). Library of 600,000+ shipped app/web screens: bold grotesk headline with inline app icons, Apps/Sites toggle, flow search. First attempt timed out on networkidle. Note: actual checkout screens sit behind the free-account/Pro wall — the homepage is captured, not a checkout flow; the flow guidance in §21 is structural (cart → details → payment → confirmation, persistent summary, one question per step), not from a captured screen.
- **12. Page Flows** — https://pageflows.com — `ref-11-pageflows.png` — GOOD. Recorded user-flow library: dark hero, platform pills (iOS/Android/Web/Emails), app-icon marquee (Uber, Instagram, Shopify, Airbnb…), "Try 3 Days" trial gate. Same caveat as Mobbin: flows are behind a $99/yr paywall; no checkout recording was captured.

### Live sites in the niche (kente / African textile / craft e-commerce)
- **13. Hinkro Kente — shop** — https://hinkrokente.com/authentic-kente-fabric/ — `ref-12-hinkro-kente.png` — GOOD. Direct Accra competitor (Ablekuma, Accra; bespoke handwoven kente since day one): dark navy ground, italic serif headline "Buy authentic Kente online, own a piece of tradition.", gold CTA "Your Kente Awaits", search with example placeholders, colour filter pills (Gold/Yellow/Red/Burgundy/Ombre…), occasion filters, 67 designs over 4 pages, graduation stoles, WhatsApp-first ordering, worldwide shipping. ⭐ WINNER (see §20).
- **14. MG Kente — product page** — https://www.mgkente.com/products/mg-authentic-hand-weaved-kente-cloth-a2430 — `ref-13-mgkente-product.png` — FAILED. Kumasi handwoven kente, $250–$595 + free shipping; variant matrix is the lesson (yards 2–12; style: female 1–3 design pieces / plain mixes / men's traditional wrap; cotton/rayon; made-to-order note; "you get the design you see" authenticity guarantee) — confirmed via text fetch, but the site returned ERR_EMPTY_RESPONSE to the headless client twice.
- **15. Daba Kente — product page** — https://www.dabakenteventures.com/product-page/6-yards-red-peach-and-gold-kente-cloth-for-women-multicoloured — `ref-14-daba-kente-product.png` — PARTIAL. The product itself has been delisted since the search index ("This product couldn't be found"), but the full store chrome rendered: black/gold header, "The African Heritage, Woven With Pride", GHS (GH₵) currency switcher, "Search By Your Color…" box, Log In / wishlist / cart icons. Product facts from text fetch: GH₵5,456 (was GH₵6,299), 6 yards / 3 pieces, cotton/rayon, DHL Express 4–6 days worldwide.
- **16. Industrie Africa** — http://www.industrieafrica.com — `ref-15-industrie-africa.png` — GOOD. Full-bleed photographic hero (two models, floral overlay), thin letterspaced serif caps headline, centred wordmark nav, announcement bar, resource library (African Fashion Lexicon, Fabric Guide, Toolkits, Craftsmanship Glossary), press strip (Vogue, Forbes, CNN…). NOTE: it has pivoted from shop to retail advisory/curation studio (IA+) — take the editorial hero and authority framing, not the business model. ⭐ WINNER (see §20).
- **17. Daba Kente — home** — https://www.dabakenteventures.com/ — `ref-17-daba-home.png` — GOOD. Full-bleed hero photo of a couple in kente; big serif "Authentic Ghanaian *Kente*" (gold italic accent word), "Handwoven • Premium Quality • Timeless Elegance", gold pill "Shop Now →"; same black/gold header + GH₵ switcher as #15. Closest single hero to Kwadat's brief. ⭐ WINNER (see §20).

### Best-in-class product UIs (shop / checkout flows)
- **18. Denim Tears — Shopify case study** — https://www.shopify.com/case-studies/denim-tears — `ref-16-denim-tears-case.png` — GOOD. Kamp Grizzly's headless (Hydrogen) rebuild: homepage collage, abstract product grid, museum-esque product detail page with archive component, story carried across pages via rich media/playlists, Sanity CMS toggles. The concept (storytelling-infused commerce; each piece treated like a museum object) is the takeaway, not the stack. ⭐ WINNER (concept, see §20).
- **19. Denim Tears — live store** — https://denimtears.com — `ref-18-denim-tears-live.png` — FAILED. The live Hydrogen storefront returned ERR_EMPTY_RESPONSE to the headless client (bot protection); the case study (#18) stands in its place.

## 20. Winners (5)

1. **Hinkro Kente (#13).** TAKE: shop-by-colour as the primary browse axis (buyers think in colours and occasions, not SKUs); italic serif display headline over a dark ground; gold CTA; occasion-led copy (weddings/engagements/graduations); search placeholders that teach the vocabulary ("gold kente, engagement kente…"). AVOID: WhatsApp-only ordering with no cart — Kwadat's edge is a real cart + Paystack checkout; the dark navy ground (Kwadat: warm near-black + warm paper, not navy); product cards that are image-only with no price visible above the fold.
2. **Daba Kente home (#17).** TAKE: photo-first hero with real people wearing the cloth; headline with one gold italic accent word; single gold pill CTA; GH₵ currency switcher in the header; "search by colour" as a first-class control. AVOID: the Wix-template chrome (grey nav bar, oversized overlapping logo block, cluttered top bar with phone + tagline + currency competing); hero type baked into the image (Kwadat: live HTML type over the photo so it stays sharp and readable on mobile); the dead product page behind it (#15) — keep every linked product live.
3. **Industrie Africa (#16).** TAKE: thin letterspaced serif caps over a full-bleed photo; centred wordmark; an education/resource layer (lexicon, fabric guide, craftsmanship glossary) as a trust builder — kente patterns have meanings, and meanings sell; announcement bar for one timely message only. AVOID: the advisory-studio structure (IA+, case studies) — Kwadat is a shop, not a consultancy; a press-logo strip Kwadat hasn't earned (do not fake it).
4. **Minimal Gallery (#6).** TAKE: the restraint system — near-black ground, one centred serif headline, pill filters, generous whitespace, image-led cards with a single quiet meta line; the cloth's colour does the loud work, the chrome stays quiet. AVOID: it is an index, not a store — no commerce patterns to copy (no price, no CTA, no cart); don't let "minimal" become empty — every Kwadat section must earn its place with a buying or trust job.
5. **Denim Tears case study (#18, concept winner).** TAKE: treat each cloth like a museum piece — provenance (weaver, loom, village), pattern meaning, occasion — on the product page; an archive/collections structure so past cloths stay discoverable; story carried across home → product → checkout instead of resetting per page. AVOID: the headless/Hydrogen complexity is not the lesson; don't build a collage homepage that hides the shop — the first screen must still let a buyer reach a product in one tap.

## 21. Patterns to carry into the design (in words — patterns only)

- **Hero style.** Photo-first, full-bleed, one real photograph of people wearing the cloth (never a gradient, never a stock pattern). A short eyebrow line, one large serif display headline (one accent word in gold italic), one plain sub-line, one pill CTA. Darken/grade the photo's lower half so live HTML type reads on mobile. Announcement bar above the header for exactly one message.
- **Section order.** Hero → trust strip (handwoven since 1995 · worldwide shipping · secure Paystack) → shop by colour/occasion → featured cloths (image-led cards) → heritage/story (weaver, loom, Bonwire/Accra) → how custom ceremonial orders work → pattern-meanings/education → testimonials with name + city (only real ones) → newsletter → footer. Story is a core section, not an afterthought.
- **Card style.** Image-led, quiet chrome: cloth photo fills the card, name in serif, price in GH₵ in clean sans, one small tag where true (e.g. "Handwoven", "Only 1 left"). No drop shadows, no gradient overlays, no badges shouting. Grid: 2 columns mobile, 3–4 desktop, generous gutters.
- **Spacing.** Generous and regular: one section rhythm (large top/bottom padding), wide content measure, cards breathe. The dark ground and the warm paper ground alternate by section — never two dark sections in a row.
- **Type pairing.** Serif display (headlines, prices' accent, product names) + clean sans body (specs, forms, buttons, prices). Letterspaced small caps for eyebrows, section labels and nav. One gold italic accent word per hero/headline at most.
- **Colour use.** Derived kente palette only: gold as the single accent (CTAs, accent word, dividers), deep red and green as rare secondary accents (tags, occasion markers), near-black grounds, warm paper grounds. Colour lives in the cloth photography and in the shop-by-colour filters — not in the chrome. Never a multi-colour gradient background.
- **Flow structure.** Shop → product (photo, yardage + style variants like MG Kente's 2–12 yards / pieces, pattern meaning, "what's in the order" block like Daba's, authenticity note) → cart (persistent summary, edit quantities) → checkout (single column mobile; contact → delivery → payment; MoMo first, card second, both via Paystack, prices in GH₵ throughout) → confirmation with order number → customer order lookup by order number/phone. WhatsApp enquiry as a secondary path on every product page (Hinkro's lesson), never the only path. Admin (/admin) kept visually separate and utilitarian: orders, products, stock — no marketing chrome inside the admin.
- **What not to do (from the rejected references).** No generic template look (Wix grey nav, overlapping logo block); no WhatsApp-only ordering; no dead links or delisted products left live; no fake press logos or invented testimonials; no hero without a readable headline; no colour used as decoration outside the cloth itself.

## 22. Method, blocks and failures (9 Dec 2026)

- Plain `chrome --headless --screenshot` against /opt/meta-chromium/chrome does not work in this sandbox: the build requires a Hatch WebGL domain policy file plus its SHA-256 (`--hatch-webgl-allowed-domains-file` / `--hatch-webgl-allowed-domains-sha256`; the platform file lives at /var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt), and even with the policy the CLI exits 0 without navigating. Direct CONNECTs from Chrome to the egress proxy fail with ERR_TUNNEL_CONNECTION_FAILED while curl succeeds — diagnosed as a Chrome→proxy IPv6 transport issue (proxy host resolves IPv6-only). Screenshots were produced with the platform's playwright-core driving the same binary through a small local IPv4 relay (127.0.0.1:3130 → egress proxy); relay stopped after the run. Scripts were in /tmp (shot.mjs, relay.py, shots-batch.sh, shots-retry.sh) and are ephemeral, not in the workspace.
- Retries: one retry round was done for the weak/failed shots, with a desktop UA (no HeadlessChrome token) and a scroll nudge for lazy images. It rescued SiteInspire (Vercel checkpoint) and Mobbin (timeout), and produced the Daba home shot; it did not rescue Behance (403), MG Kente (empty response), Land-book (blank) or Awwwards (Forbidden on retry — rate-limited; the first capture had rendered the gallery shell). No further retries were attempted.
- Sources that blocked or hid content: Behance (403/400 bot block), SiteInspire first attempt (Vercel checkpoint), Mobbin and Page Flows (checkout/flow screens behind login/Pro paywall — homepages captured only), MG Kente and Denim Tears live store (empty responses — bot protection), Land-book (blank render), Awwwards (rate-limit on repeat hits).
- Note: `woven-africa-home-1440.png` in this folder is the parent agent's file (Woven Africa mirror render for reference #1), not part of this pass — left untouched.
