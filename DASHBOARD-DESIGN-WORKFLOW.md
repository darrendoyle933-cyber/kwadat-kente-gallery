# Dashboard Design System & Workflow — Kwadat Kente Gallery (adaptation note)

> SOURCE: this file is the Nosyra Receptionist dashboard workflow, pasted by Darren on 2026-12-09, reused for the Kwadat admin dashboard. The original text follows verbatim below this note.
>
> KWADAT ADAPTATIONS (read first — these override the original where they conflict):
> - **Brand tokens (§1): SWAP for Kwadat's own kit** — FigCraft tokens in `design/tokens-tailwind.css` (warm paper `#FAF6EF`, gold accent `#C9A227`, deep red `#8C1D18`, green `#1E5B3C`, ink `#141210`) and fonts Playfair Display (display) + Inter (body), Kwadat logo in `public/logo/`. Do NOT use Crown Roofing's slate/brick/amber/Oswald, and do NOT use Nosyra navy/cyan.
> - **Prices (§1, §11): KEEP.** The "no product prices on a dashboard" rule is written for the live-chat Receptionist product. Kwadat is e-commerce — prices, orders, revenue are the seeded business data the admin must show. What transfers: never invent a figure, price, or name.
> - **WhatsApp (§1, §12): KEEP.** The "no WhatsApp/SMS wording" rule is Receptionist-specific (live-chat-only). Kwadat's proposal includes WhatsApp enquiry links — they stay. What transfers: no sample/lorem wording in served HTML.
> - Everything else (§2–§10, §12) applies as written: type scale, plain icon sidebar, overview summary-only, tables with pagination + clipping, no-scroll rule, 1440/1024/768/390 probes, shadcn/ui + Tremor, design references (patterns only).

---

# Dashboard Design System & Workflow

Reusable design workflow for the Nosyra Receptionist dashboard — and any other
dashboard built the same way. Follow this file and the dashboard comes out
consistent: same styles, same responsive behaviour, same clipping, same
no-scroll rule.

## 1. Brand tokens — the client brand's own

The dashboard wears the **client brand's own colours, not Nosyra's**.
Nosyra navy `#16324F` / cyan `#29B6E8` belong to the marketing homepage
only (it is Nosyra's product page). The /admin dashboard — the client's
own dashboard — uses the client brand's palette.

Current client brand: **Crown Roofing Co.** — "Roofs built to last."
Full kit: `design/brand-kit-crown-roofing.md`. Logo:
`public/crown-roofing-logo.svg`.

| Token | Value | Use |
|---|---|---|
| Slate (primary) | `#22262B` | Headers, text, sidebar active state |
| Brick red (accent) | `#B3402A` | Accent, links, CTAs, highlights |
| Amber (secondary) | `#E9A426` | Secondary accent, KPI tint |
| Off-white | `#F7F4EF` | Backgrounds |
| Mid grey | `#6B7280` | Secondary text |
| Page background | `#edf0f3` | Soft grey page background |
| Card surface | `#FFFFFF` | White rounded containers |
| KPI tints | slate / brick / amber / soft green (pastels) | One soft tint per KPI card |

Fonts: Oswald (headlines, 600/700, uppercase) + Inter (body).
When this workflow is reused for another dashboard, swap this section for
that client's own brand kit — same structure, their colours, their fonts,
their logo. Never carry Nosyra's tokens into a client's dashboard.

Typography: Oswald for headlines, Inter for body (per the client brand kit).
No product prices anywhere on a dashboard. No WhatsApp / SMS wording on a
live-chat-only product.

## 2. Type scale (small, detailed)

| Element | Size |
|---|---|
| Page titles | 20px |
| KPI values | 20px |
| Card titles | 13px |
| Body / buttons | 13px |
| Table text | 12px |
| Table headers | 10px (uppercase) |

Spacing: card padding 20px → 16px, gaps 16px → 12px, section spacing
24px → 16px, sidebar width 256px → 224px. Search inputs narrow.
KPI grid is 4-across from `md` breakpoint.

## 3. Sidebar — a plain list with icons

- Sidebar navigation is a simple vertical `<ul>`, one item per line.
- Small plain uppercase section headings (Main / Work / System) — not boxes.
- No card-style blocks. The tip/help area is plain text under a divider.
- Every item has a small 14px stroke icon next to its label
  (Overview = grid, Conversations = chat, Bookings = calendar,
  Audit & QA = shield-check, Follow-ups = clock, Settings = sliders,
  Log out = log-out icon).
- No icon library is required; inline SVG strokes are enough.

## 4. Overview page — summary only

Overview carries NO full details. It shows only:

1. Greeting header ("Good morning/afternoon/evening, {name}" + real date)
2. KPI cards (pastel, one tint each)
3. Exactly one chart
4. A short AI summary with a suggested next action

No full tables, no full transcripts, no calendar, no walkthrough, no audit
detail, no long lists on Overview. Every card links out with "View all →"
to the page that holds the full detail.

## 5. Tables and lists

- Tables live inside their own card and scroll horizontally *inside the
  card* (`overflow-x-auto` on the card). The page itself never scrolls
  sideways.
- Table minimum width 640px (Recent activities 600px).
- Status pills for states (e.g. Confirmed / Held / Paid / Pending).
- Expandable rows: a row opens to show full detail + audit + held reply.
- **Pagination:** every long list shows a small page size (5 rows per page)
  with Previous / Next buttons and page numbers ("Page 1 of 2", "Next →").
  No single page carries the whole list.
- Search + Export CSV on Conversations and Bookings tables.
- Lower-priority columns hide on narrow screens (e.g. Need below `md`,
  Inspection/Service below `lg`, Summary below `lg` on Recent activities).

## 6. Clipping rule — detail is always clipped

Wherever detail text appears (summaries, transcript previews, AI summary
lines, table cell text, activity descriptions), clamp it: truncate with an
ellipsis after a short limit (1–2 lines) instead of letting it expand and
push the page out of shape. The full detail is only seen when the user
opens that item's own page or expands its row.

Technical cause found Dec 9, 2026: hidden `sr-only` spans inside table
header cells escaped their scroll containers and widened the page (up to
+538px on phone). Fix: use `aria-label` on the empty `<th>` instead of
`sr-only` spans, give grid children `min-w-0`, and keep `overflow-x-clip`
on `<main>` as a guard.

## 7. No-scroll rule

Every dashboard page must fit within **one screen height — no scrolling
down**. Anything that would push a page taller than the viewport gets
paginated to a next page, moved to another page, or clipped — never
scrolled. Verify per tab/page: page height ≤ viewport height.

## 8. Responsive breakpoints

| Width | Layout |
|---|---|
| Desktop (≥1024px) | Sidebar + content + right rail |
| Tablet (768–1023px) | Right rail stacks below content |
| Phone (<768px) | Single column; nav wraps into a clean list (no swipe strip); KPI cards 2-per-row; wide tables scroll inside their cards; page never scrolls sideways |

Probe widths to check every time: 1440 / 1024 / 768 / 390px, every tab,
detail rows expanded. Target: 0 horizontal-overflow combos and every page
fitting in one viewport height.

## 9. Frameworks

Use **both**, together:

- **shadcn/ui** (base) — best overall for Next.js + Tailwind in 2026
  (75k GitHub stars, free MIT). Components are copied into the project as
  your own code (text files — fits a text-only push). Tailwind-native,
  smallest bundle (~577KB), official dashboard blocks (`dashboard-01`)
  give the sidebar list, KPI cards, and paginated tables. Use it for
  layout, sidebar, tables with pagination, and summary cards.
- **Tremor** (dashboard pieces) — purpose-built for dashboards: KPI cards,
  chart wrappers, progress bars, data tables. Use it for the KPI/chart
  pieces on top of shadcn/ui.

Do NOT use MUI (709KB, CSS-in-JS fights Tailwind, Material look fights
custom branding) or Ant Design (1.3MB, heaviest). Mantine is the fallback
if shadcn blocks do not cover something.

Reference starter for patterns (borrow patterns, do not clone or copy
branding): next-shadcn-dashboard-starter by Kiranism (7.2k stars, MIT,
Next.js + shadcn + Tailwind, data tables with pagination).

## 10. Design references (layout/patterns only)

Never copy their numbers, names, or prices — only layout and patterns.

- **Niond** (sales) — pastel KPI cards, right rail (daily meeting + team list)
- **hope** (HR) — greeting header, KPI sparklines, calendar panel, meetings list
- **Zendenta** (sales) — grouped sidebar, expandable table rows, status pills
- **CloseCRM** (billing) — usage progress bars, invoice-style table
- **Finexy** (finance) — greeting with date, top tabs, recent activities table
- **AdminLTE SaaS examples** — tables first, AI summary as a first-class
  surface, quiet chrome, one chart, KPI hierarchy, progressive disclosure,
  empty states, one shared page template

## 11. Data rules

- All numbers and rows stay the seeded data. Never invent a figure, a
  price, or a name to fill a design.
- Keep the demo login working; keep live-chat-only wording; keep prices
  off the page.

## 12. Verification checklist (every iteration)

- [ ] Local build passes
- [ ] Home / admin / customer return 200 live
- [ ] Zero WhatsApp / SMS / sample wording in served HTML
- [ ] Headless probe at 1440 / 1024 / 768 / 390px: 0 horizontal-overflow combos
- [ ] Every tab/page height ≤ viewport height (no scroll down)
- [ ] Pagination works (Previous / Next, page numbers)
- [ ] Overview shows summary only, with "View all →" links
- [ ] Sidebar is a plain list with small icons
- [ ] Seeded data intact (names, refs, KPIs)
