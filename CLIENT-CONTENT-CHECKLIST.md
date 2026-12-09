# Client Content Checklist — Kwadat Kente Gallery Ltd.

What Eric / Kwadat Kente Gallery still needs to send before this website can go live. Every item comes from the proposal (Section 30) or from gaps found in research on 9 December 2026. Nothing here is invented.

## BLOCKING GO-LIVE (the site cannot launch without these)

| # | Item | Why it blocks | Status |
|---|------|---------------|--------|
| 1 | **Official product prices in GH₵** — every product, by name, with its price | All prices on the site are currently PLACEHOLDER prices, labelled as such. No Kwadat price list is published anywhere online. | NOT RECEIVED |
| 2 | **Real product photos** — one clear photo per product (cloth laid flat or worn, good light) | Product tiles currently use real Pexels photos of kente being worn, labelled as stand-ins. Eric's own cloth must replace them before launch. | NOT RECEIVED |
| 3 | **Paystack merchant credentials** (live public key) + business registration documents | Checkout currently uses a placeholder key (`pk_test_XXXXXXXXXXXXXXXX`). Live MoMo/card payments cannot be tested or enabled without the client's own merchant account. | NOT RECEIVED |
| 4 | **Preferred domain name** | The site is deployment-ready but has no domain until Eric chooses one. The domain is registered in Kwadat Kente Gallery Ltd.'s name. | NOT RECEIVED |

## A. Company and brand

- [x] Logo file — **RECEIVED 9 Dec 2026**: real logo extracted from Kwadat's WhatsApp Business profile (Darren). Full kit in `assets/logo-kit/` (27 files; zip `assets/kwadat-kente-logo-kit.zip`). **INSTALLED**: `public/logo/` (14), `public/icons/` (7), `public/og-image.png`, `public/site.webmanifest`, `src/components/Logo.tsx`. The web logo hunt is closed. The old monogram placeholder is retired — see Phase 3 brief §3 and addendum §B10 for the layout wiring.
- [ ] Brand colours (exact hex values) and fonts — if none exist, confirm the derived kente palette (gold, deep red, green, black) is acceptable
- [ ] Company profile / business description / company story and brand message (the About page currently carries a short draft)
- [ ] Tagline, if any
- [ ] **Confirm the founding year**: Instagram bio says "since 1995"; a LinkedIn page implies ~1991. Confirm before it is printed on the site.
- [ ] Social links: confirm Instagram is @kwadatkente_; confirm whether a Facebook Page exists (none was found on 9 Dec 2026)

## B. Products and fabric designs

- [ ] Product photographs (see #2 above)
- [ ] Product names, descriptions, prices and categories
- [ ] Fabric collections, patterns and original design files
- [ ] Colour variations, stock and availability information
- [ ] Confirm the 8 placeholder products are right (Classic Kente Cloth, Royal Kente Cloth, Engagement Kente Set, Wedding Kente Set — Bride & Groom, Graduation Stole, Graduation Sash, Kente Shawl, Kente Fabric — 2 Yards) — add, remove or rename as needed

## C. Customization

- [ ] Supported customization options and available colour combinations
- [ ] Customization restrictions, rules for one-time customization, conditions for additional customization
- [ ] Any applicable customization fees
- [ ] Whether previews can be offered without payment, and which customizations require consultation

## D. Consultation

- [ ] Availability, available dates and time slots
- [ ] Consultation procedures and contact details
- [ ] Consultation fees, if applicable

## E. Orders and delivery

- [x] Delivery locations, charges and timelines — **RECEIVED 9 Dec 2026 from the client's own Terms & Conditions (effective 30/11/2026)**: Accra & Kumasi 1–2 business days; other Ghana regions 2–4 days; international 4–7 business days via DHL Express / FedEx / UPS, tracked; customs/duties on the buyer. Delivery *charges* (the GH₵/USD amounts) are still not stated — confirm the actual shipping fees.
- [x] Shipping and returns policy — **RECEIVED 9 Dec 2026 from the same document**: 70% deposit + written design approval starts production; balance + shipping cleared before dispatch (after Kwadat sends photos/videos); custom orders final sale once weaving begins; ready-to-ship returns/exchanges within 7 days if unused; defects within 48 hours with photo/video evidence; changes within 48 hours of deposit; cancellations within 48 hours refunded minus 35% fee, after that non-refundable; rush orders 25–35% fee where available.
- [ ] Order notification preferences (email / WhatsApp)

## F. Payment and technical

- [ ] Preferred domain name (see #4 above)
- [ ] Payment provider details, business registration documents and merchant credentials (see #3 above)
- [ ] Existing domain and hosting details, if applicable

## G. Open questions from the client's own Terms & Conditions (30 Nov 2026) — for Eric to confirm

These were listed at the end of the T&Cs document Darren pasted on 9 Dec 2026. Do NOT invent answers.

- [ ] **In-house sewing/tailoring?** — Do they sew Kaba & Slit or graduation gowns in-house? If yes, it adds 1–2 weeks to the weaving timeline, and the site must say so.
- [ ] **Deposit-to-balance ratio** — the T&Cs document itself states a 70% initial deposit (so 70/30), but it was still listed as an open question. Confirm 70/30 is correct before launch.
- [ ] **Preferred payment methods beyond Paystack?** — Mobile Money, bank transfer, Stripe/PayPal? The proposal specifies Paystack (MoMo + card); confirm whether bank transfer is also accepted, and how the 30% balance is collected.
- [ ] **Bulk institutional orders?** — Do they take bulk orders (e.g., schools for graduation stoles, traditional councils)? These may need separate wholesale deposit terms, which the site would need to state.

## H. Contact-detail discrepancies (client's own T&Cs, 30 Nov 2026, overrides older listings)

- [ ] **Email**: the T&Cs document says **kwadat.kente@gmail.com**. Older web listings show **kwadat1@yahoo.com**. The site uses the gmail as primary. Confirm the yahoo address is dead / which inbox Eric actually reads.
- [ ] **Second phone**: older listings show **+233 24 408 0380** alongside the WhatsApp number. The T&Cs document lists only **+233 594064096** and **0302953627**. The site shows only the two numbers from the T&Cs. Confirm whether the 024 number is still active.
- [ ] **Studio address**: T&Cs say **54 Cactus Street, Teshie Nungua Estates, Accra, GhanaPost GPS GZ 027-4626**; postal **P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana**. Confirm the studio is open to walk-in visitors and the hours still stand (Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed — from older listings, not in the T&Cs).

## Notes

- The quality and format of the original artwork directly affects how accurately designs can be recoloured in previews (proposal Section 7).
- Wedding credits found online (BellaNaija, LoveWeddingsNG, Outtah, Asetena) name @kwadatkente_ as kente supplier — confirm before reusing any wedding photos on the site, and confirm image rights.
- Third-party listings misspell the name "Kwadat Kente Gallary Ltd" — the site uses the correct spelling "Gallery".

## Demo build (9 Dec 2026) — placeholder values in the app

Recorded here so the demo is never mistaken for the live site:

- **12 demo products** with placeholder GH₵ prices (see the blocking item #1 —
  the checklist's earlier "8 placeholder products" line is superseded by the
  12-product demo catalogue).
- **Customization access fee: GH₵500** (demo default; confirm the real amount
  — checklist §C).
- **Shipping rates (demo placeholders):** Accra GH₵50, Kumasi GH₵80, elsewhere
  in Ghana GH₵120, outside Ghana GH₵350 — confirm the real charges (§E).
- **Paystack is in test/placeholder mode** with simulated verification; no
  real money moves. Live keys are blocking item #3.
- **Business rules (proposal §31) run on configurable defaults** (Admin →
  Settings): guests purchase only; payment before entitlement activation;
  drafts do not consume an entitlement; no consultation fee at booking;
  entitlement expiry OFF; additional-request fee configurable; consultation
  optional; previews free. Confirm each before launch (§C–D).
- **No domain or hosting purchased** (Darren's decision — demo for now).
