#!/usr/bin/env python3
"""Build the Kwadat Kente Gallery FigCraft design from the Phase 3 brief.

Generates figcraft-cli `run` step JSON per frame and applies them in sequence
to design/kwadat-kente-gallery.figcraft. Run from the project root:
    python3 design/build_figcraft.py [frame ...]
With no args, builds every frame. Each frame is one CLI run (all-or-nothing
per frame only), so a failure loses one frame, not the whole file.
"""
import json, shutil, subprocess, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG = os.path.join(ROOT, "design", "kwadat-kente-gallery.figcraft")
IMG = os.path.join(ROOT, "public", "images")
CLI = os.path.expanduser("~/.local/bin/figcraft-cli")
TMP = "/tmp/figcraft-build"
os.makedirs(TMP, exist_ok=True)

# ---- tokens (Phase 3 brief §1) ----
INK = "#141210"; MUTED = "#5C554A"; BG = "#FAF6EF"; SURFACE = "#FFFFFF"
WARM = "#F3EBD8"; BORDER = "#E4DCCB"; GOLD = "#C9A227"; RED = "#8C1D18"
GREEN = "#1E5B3C"; DARKBG = "#141210"; DARKSURF = "#201C18"; DARKINK = "#FAF6EF"
DARKMUTED = "#C9BFA9"; DARKBORDER = "#3A332A"; DARKGOLD = "#D9B84A"
DISPLAY = "Playfair Display"; BODY = "Inter"
PAGE_W = 1440; MARGIN = 96; CONTENT = PAGE_W - 2 * MARGIN  # 1248

_steps = []
_n = [0]

def _as():
    _n[0] += 1
    return f"n{_n[0]}"

def step(command, params, as_name=None):
    s = {"command": command, "params": params}
    if as_name:
        s["as"] = as_name
    _steps.append(s)
    return {"$ref": as_name} if as_name else None

def ref(name):
    return {"$ref": name}

# ---- primitives ----
def frame(parent, name, w, h=None, layout=None, gap=0, padding=0, fill=None,
          radius=None, stroke=None, stroke_w=None, fill_w=False):
    a = _as()
    props = {"sizingH": "fill" if fill_w else "fixed"}
    if h is not None:
        props["sizingV"] = "fixed"
    else:
        props["sizingV"] = "hug"
    if layout:
        props["layout"] = layout
        props["gap"] = gap
        props["padding"] = padding
    if fill:
        props["fill"] = fill
    if radius is not None:
        props["cornerRadius"] = radius
    if stroke:
        props["stroke"] = stroke
        props["strokeWeight"] = stroke_w or 1
    p = {"type": "frame", "name": name, "width": w, "props": props}
    if h is not None:
        p["height"] = h
    if parent is not None:
        p["parent"] = parent
    step("node.create", p, a)
    return ref(a)

def text(parent, s, size=16, style="Regular", family=BODY, fill=INK, width=None,
         align=None, lh=None, spacing=None):
    a = _as()
    props = {"fontSize": size, "fontStyle": style, "fontFamily": family, "fill": fill}
    if width:
        props["width"] = width
        props["sizingH"] = "fixed"
    else:
        props["sizingH"] = "hug"
    if align:
        props["textAlign"] = align
    if lh:
        props["lineHeight"] = lh
    if spacing:
        props["letterSpacing"] = spacing
    p = {"type": "text", "parent": parent, "text": s, "props": props}
    step("node.create", p, a)
    return ref(a)

def rect(parent, w, h, fill, radius=None):
    a = _as()
    props = {"fill": fill, "sizingH": "fixed", "sizingV": "fixed"}
    if radius is not None:
        props["cornerRadius"] = radius
    p = {"type": "rectangle", "parent": parent, "width": w, "height": h, "props": props}
    step("node.create", p, a)
    return ref(a)

def photo(parent, w, h, filename, radius=None):
    """Rectangle filled with a real photo (image.place target mode)."""
    r = rect(parent, w, h, SURFACE, radius)
    step("image.place", {"path": os.path.join(IMG, filename), "target": r,
                         "mode": "crop"})
    return r

def kente_strip(parent, w, h=6):
    """Four vertical kente strips: gold, red, green, black."""
    f = frame(parent, "KenteStrip", w, h, layout="horizontal", gap=0)
    for c in (GOLD, RED, GREEN, INK):
        a = _as()
        step("node.create", {"type": "rectangle", "parent": f, "width": w // 4,
                             "height": h, "props": {"fill": c, "sizingH": "fill",
                                                    "sizingV": "fixed"}}, a)
    return f

def button(parent, label, bg=GOLD, fg=INK, outline=False, size=16):
    a = _as()
    props = {"layout": "horizontal", "mainAlign": "center", "crossAlign": "center",
             "padding": [14, 28, 14, 28], "cornerRadius": 999, "sizingH": "hug",
             "sizingV": "hug"}
    if outline:
        props["fill"] = SURFACE; props["stroke"] = INK; props["strokeWeight"] = 1.5
    else:
        props["fill"] = bg
    step("node.create", {"type": "frame", "name": f"Btn-{label[:14]}", "props": props,
                         "parent": parent}, a)
    text(ref(a), label, size=size, style="Semi Bold", fill=fg)
    return ref(a)

def eyebrow(parent, s, fill=RED):
    return text(parent, s.upper(), size=12, style="Semi Bold", fill=fill, spacing=2.0)

LOGO_LIGHT = os.path.join(ROOT, "assets", "logo-kit", "logo",
                          "kwadat-kente-logo-transparent-512.png")
LOGO_WHITE = os.path.join(ROOT, "assets", "logo-kit", "logo",
                          "kwadat-kente-logo-white-512.png")

def logo(parent, dark=False, height=56):
    """Real Kwadat logo (from the client's WhatsApp Business profile, 9 Dec 2026).
    Black lockup on light backgrounds; white lockup on dark. Never stretched or
    recoloured — the files are used as supplied, at the lockup's own aspect (512:423)."""
    w = round(height * 512 / 423)
    src = LOGO_WHITE if dark else LOGO_LIGHT
    g = frame(parent, "Logo", w, height, layout="horizontal", gap=0)
    r = rect(g, w, height, SURFACE if not dark else DARKBG)
    step("image.place", {"path": src, "target": r, "mode": "fit"})
    return g

def spacer_fill(parent):
    """Invisible flexible spacer for auto-layout rows (absorbs slack)."""
    a = _as()
    step("node.create", {"type": "rectangle", "parent": parent, "width": 10,
                         "height": 10, "props": {"fill": SURFACE, "sizingH": "fill",
                                                 "sizingV": "fixed"}}, a)
    return ref(a)

def header(parent):
    h = frame(parent, "Header", PAGE_W, 72, layout="horizontal", gap=24,
              padding=[0, 64, 0, 64], fill=SURFACE)
    logo(h)
    nav = frame(h, "Nav", 480, 40, layout="horizontal", gap=28)
    for item in ("Home", "Shop", "Services", "Our Story", "Contact"):
        text(nav, item, size=15, style="Medium", fill=INK)
    spacer_fill(h)
    button(h, "WhatsApp", bg=GREEN, fg="#FFFFFF", size=15)
    cart = frame(h, "CartBtn", 120, 48, layout="horizontal", gap=8, fill=WARM, radius=999)
    text(cart, "Cart (2)", size=15, style="Semi Bold", fill=INK)
    return h

def footer(parent):
    f = frame(parent, "Footer", PAGE_W, None, layout="vertical", gap=0, fill=DARKBG)
    kente_strip(f, PAGE_W, 6)
    body = frame(f, "FooterBody", PAGE_W, None, layout="horizontal", gap=64,
                 padding=[56, MARGIN, 48, MARGIN])
    col1 = frame(body, "FCol1", 300, None, layout="vertical", gap=16)
    logo(col1, dark=True)
    text(col1, "Hand-woven authentic Ghanaian kente, made in Accra since 1995.",
         size=14, fill=DARKMUTED, width=280, lh="150%")
    for title, lines in (
        ("Shop", ["Kente Cloth", "Engagement & Wedding", "Graduation", "Accessories"]),
        ("Gallery", ["Our Story", "Services", "Contact", "Terms & Conditions"]),
        ("Contact", ["54 Cactus Street, Teshie Nungua Estates, Accra",
                     "GPS: GZ 027-4626 · P.O. Box TN 859",
                     "Mon–Fri 8am–6pm · Sat 9am–4pm · Sun closed",
                     "+233 594064096 (WhatsApp) · 030 295 3627",
                     "kwadat.kente@gmail.com · @kwadatkente_"]),
    ):
        col = frame(body, f"FCol-{title}", 260, None, layout="vertical", gap=12)
        text(col, title.upper(), size=12, style="Semi Bold", fill=DARKGOLD, spacing=1.5)
        for ln in lines:
            text(col, ln, size=14, fill=DARKMUTED, width=260, lh="150%")
    base = frame(f, "FooterBase", PAGE_W, None, layout="horizontal", gap=16,
                 padding=[20, MARGIN, 24, MARGIN])
    text(base, "© 2026 Kwadat Kente Gallery Ltd. · Hand-woven in Accra, Ghana · Brand colours derived from kente cloth.",
         size=12, fill=DARKMUTED)
    return f

PRODUCTS = [
    ("classic-kente-cloth", "Classic Kente Cloth", "Classic Collection",
     "Hand-woven classic kente cloth, woven on the traditional loom in Accra.",
     "GH₵1,500", "per 6-yard cloth", "product-classic.jpg"),
    ("royal-kente-cloth", "Royal Kente Cloth", "Royal Collection",
     "A richer, heavier weave in royal colourways — our finest full cloth.",
     "GH₵3,200", "per 8-yard cloth", "product-royal-gold.jpg"),
    ("engagement-kente-set", "Engagement Kente Set", "Ceremony Collection",
     "Matching kente for the couple — woven as one set for the engagement day.",
     "GH₵4,800", "per couple set", "product-heritage.jpg"),
    ("wedding-kente-set", "Wedding Kente Set — Bride & Groom", "Ceremony Collection",
     "Our grandest wedding set — bride and groom kente woven to match.",
     "GH₵6,000", "per couple set", "product-kumasi-queen.jpg"),
    ("graduation-stole", "Graduation Stole", "Graduation Collection",
     "Hand-woven kente stole for graduation day.", "GH₵850", "each", "product-elegant.jpg"),
    ("graduation-sash", "Graduation Sash", "Graduation Collection",
     "Hand-woven kente sash for graduation day.", "GH₵800", "each", "product-beaded.jpg"),
    ("kente-shawl", "Kente Shawl", "Classic Collection",
     "A lighter hand-woven kente shawl for everyday wear.", "GH₵900", "each",
     "product-celebration.jpg"),
    ("kente-fabric-2yards", "Kente Fabric — 2 Yards", "Classic Collection",
     "Hand-woven kente fabric by the piece — for sewing your own style.",
     "GH₵1,000", "per 2-yard piece", "fabrics-display.jpg"),
    ("female-slit-kaba", "Female Slit & Kaba Set (3-piece)", "Ceremony Collection",
     "Three-piece Slit & Kaba set, woven to match.", "GH₵4,200", "per 3-piece set",
     "product-kumasi-queen.jpg"),
    ("baby-christening-cloth", "Baby Christening Cloth", "Ceremony Collection",
     "Soft hand-woven cloth for christening and outdooring.", "GH₵1,200", "each",
     "occasion-family.jpg"),
    ("royal-regalia-asasia", "Royal Regalia — Asasia", "Royal Collection",
     "Heavy double-weave regalia for chiefs and durbars.", "GH₵9,500", "per cloth",
     "product-royal-gold.jpg"),
    ("ready-classic-cloth", "Ready-to-Ship Classic Cloth", "Classic Collection",
     "Woven and ready — ships in 1–2 days. Returnable within 7 days.",
     "GH₵1,800", "per 6-yard cloth", "product-classic.jpg"),
]

def product_card(parent, p, w=294, img_h=360):
    _id, name, coll, short, price, unit, img = p
    card = frame(parent, f"Card-{_id}", w, None, layout="vertical", gap=12)
    photo(card, w, img_h, img, radius=12)
    text(card, coll.upper(), size=11, style="Semi Bold", fill=RED, spacing=1.5)
    text(card, name, size=20, style="Bold", family=DISPLAY, fill=INK, width=w, lh="120%")
    text(card, short, size=14, fill=MUTED, width=w, lh="150%")
    row = frame(card, "PriceRow", w, None, layout="horizontal", gap=8)
    text(row, price, size=20, style="Bold", family=DISPLAY, fill=INK)
    text(row, unit, size=13, fill=MUTED)
    button(card, "View cloth", outline=True, size=14)
    return card

def section_head(parent, eyebrow_s, h2, sub=None):
    s = frame(parent, "SectionHead", CONTENT, None, layout="vertical", gap=12)
    eyebrow(s, eyebrow_s)
    text(s, h2, size=36, style="Bold", family=DISPLAY, fill=INK, width=CONTENT, lh="110%")
    if sub:
        text(s, sub, size=16, fill=MUTED, width=800, lh="150%")
    return s

# ---- frames ----
def build_home():
    page = frame(None, "01 Home", PAGE_W, None, layout="vertical", gap=0, fill=BG)
    kente_strip(page, PAGE_W, 6)
    header(page)
    # Hero
    hero = frame(page, "Hero", PAGE_W, None, layout="horizontal", gap=64,
                 padding=[64, MARGIN, 64, MARGIN])
    left = frame(hero, "HeroCopy", 560, None, layout="vertical", gap=20)
    eyebrow(left, "Hand-woven in Accra · Since 1995")
    text(left, "Authentic Ghanaian kente, woven by hand, made for your biggest days.",
         size=56, style="Bold", family=DISPLAY, fill=INK, width=560, lh="105%")
    text(left, "Engagement & wedding fabric · Graduation stoles & sashes · Worldwide shipping",
         size=17, fill=MUTED, width=520, lh="150%")
    ctas = frame(left, "HeroCTAs", 560, None, layout="horizontal", gap=16)
    button(ctas, "Shop the collections")
    button(ctas, "Start a custom kente", outline=True)
    text(left, "70% deposit starts production · Balance cleared before dispatch · See Terms",
         size=13, fill=MUTED, width=560)
    photo(hero, 560, 640, "hero-weaving.jpg", radius=16)
    # Trust strip
    trust = frame(page, "TrustStrip", PAGE_W, None, layout="horizontal", gap=24,
                  padding=[28, MARGIN, 28, MARGIN], fill=WARM)
    for t in ("Since 1995 · Hand-woven in Accra", "Authentic, not printed",
             "Worldwide shipping", "Pay with MoMo or card"):
        text(trust, t, size=15, style="Semi Bold", fill=INK)
    # Featured
    feat = frame(page, "Featured", PAGE_W, None, layout="vertical", gap=32,
                 padding=[72, MARGIN, 72, MARGIN])
    section_head(feat, "Featured cloth", "Featured cloth",
                 "Hand-woven pieces, ready to order. Prices are indicative until the gallery confirms its official price list.")
    grid = frame(feat, "FeaturedGrid", CONTENT, None, layout="horizontal", gap=24)
    for p in PRODUCTS[:4]:
        product_card(grid, p)
    # Why hand-woven
    why = frame(page, "WhyHandwoven", PAGE_W, None, layout="horizontal", gap=64,
                padding=[72, MARGIN, 72, MARGIN], fill=SURFACE)
    wleft = frame(why, "WhyCopy", 600, None, layout="vertical", gap=20)
    eyebrow(wleft, "Why kente from Kwadat")
    text(wleft, "Why kente from Kwadat", size=36, style="Bold", family=DISPLAY, fill=INK)
    for title, body in (
        ("Woven, not printed", "Every strip is woven on the wooden loom, so the pattern runs through the cloth, front and back."),
        ("Made for the day", "Engagements, weddings, graduations, durbars — cloth woven for the occasion."),
        ("Your colours, your pattern", "Choose the dominant colourway, pattern and length; every cloth is woven to order."),
    ):
        b = frame(wleft, "WhyPoint", 600, None, layout="vertical", gap=6)
        text(b, title, size=18, style="Semi Bold", family=DISPLAY, fill=INK)
        text(b, body, size=15, fill=MUTED, width=560, lh="150%")
    photo(why, 520, 560, "loom-closeup.jpg", radius=16)
    # Custom call-out (dark red panel)
    custom = frame(page, "CustomCallout", PAGE_W, None, layout="horizontal", gap=64,
                   padding=[72, MARGIN, 72, MARGIN], fill=RED)
    cleft = frame(custom, "CustomCopy", 600, None, layout="vertical", gap=20, fill=RED)
    text(cleft, "CUSTOM KENTE", size=12, style="Semi Bold", fill=DARKGOLD, spacing=2.0)
    text(cleft, "Your own kente, woven for one occasion.", size=36, style="Bold",
         family=DISPLAY, fill="#FFFFFF", width=600, lh="110%")
    text(cleft, "Tell us the occasion, the colours and the pattern — we weave it for you. Production starts after a 70% deposit and your written approval of the final design.",
         size=16, fill="#F3D9D7", width=560, lh="150%")
    button(cleft, "Start on WhatsApp", bg=GOLD, fg=INK)
    photo(custom, 520, 560, "occasion-family.jpg", radius=16)
    # Services preview
    svc = frame(page, "ServicesPreview", PAGE_W, None, layout="vertical", gap=32,
                padding=[72, MARGIN, 72, MARGIN])
    section_head(svc, "Services", "Services",
                 "Custom weaving, weddings and engagements, graduation stoles and sashes — and worldwide shipping on every order.")
    sgrid = frame(svc, "ServicesGrid", CONTENT, None, layout="horizontal", gap=24)
    for title, body, img in (
        ("Custom weaving", "Your colours, your pattern, woven to order. 6–10 weeks depending on the piece.",
         "fabrics-market.jpg"),
        ("Weddings & engagements", "Matching kente for bride and groom, woven as one set. Order 3–4 months ahead.",
         "product-celebration.jpg"),
        ("Graduation stoles & sashes", "Hand-woven stoles and sashes for graduation day. 3–5 weeks.",
         "product-accra.jpg"),
    ):
        card = frame(sgrid, f"Svc-{title[:10]}", 400, None, layout="vertical", gap=12)
        photo(card, 400, 260, img, radius=12)
        text(card, title, size=22, style="Bold", family=DISPLAY, fill=INK, width=400)
        text(card, body, size=15, fill=MUTED, width=380, lh="150%")
        text(card, "See services →", size=15, style="Semi Bold", fill=RED)
    # Story strip
    story = frame(page, "StoryStrip", PAGE_W, None, layout="horizontal", gap=64,
                  padding=[72, MARGIN, 72, MARGIN], fill=SURFACE)
    photo(story, 520, 420, "hands-weaving.jpg", radius=16)
    sright = frame(story, "StoryCopy", 600, None, layout="vertical", gap=20)
    eyebrow(sright, "Our story")
    text(sright, "Woven in Accra since 1995.", size=36, style="Bold", family=DISPLAY, fill=INK)
    text(sright, "Kwadat Kente Gallery has woven authentic kente in Accra since 1995 — narrow strips on the wooden treadle loom, joined into full cloths that carry the occasion. Kente was inscribed by UNESCO in 2024.",
         size=16, fill=MUTED, width=580, lh="160%")
    text(sright, "Read our story →", size=15, style="Semi Bold", fill=RED)
    # Visit strip
    visit = frame(page, "VisitStrip", PAGE_W, None, layout="vertical", gap=16,
                  padding=[64, MARGIN, 64, MARGIN])
    eyebrow(visit, "Visit the gallery")
    text(visit, "Visit the gallery", size=36, style="Bold", family=DISPLAY, fill=INK)
    text(visit, "54 Cactus Street, Teshie Nungua Estates, Accra — GhanaPost GPS GZ 027-4626 · Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed · Hotline 030 295 3627 · kwadat.kente@gmail.com",
         size=16, fill=MUTED, width=1000, lh="160%")
    row = frame(visit, "VisitCTAs", 600, None, layout="horizontal", gap=16)
    button(row, "Get directions", outline=True)
    button(row, "Call the hotline", bg=GOLD, fg=INK)
    footer(page)
    return page

def input_row(parent, label, value, w=560):
    r = frame(parent, f"Field-{label[:12]}", w, None, layout="vertical", gap=6)
    text(r, label, size=13, style="Semi Bold", fill=INK)
    f = frame(r, "Input", w, 48, layout="horizontal", gap=8, fill=SURFACE,
              radius=10, stroke=BORDER, stroke_w=1)
    text(f, value, size=15, fill=MUTED)
    return r

def stat_card(parent, label, value, sub, w=294):
    c = frame(parent, f"Stat-{label[:12]}", w, None, layout="vertical", gap=6,
              fill=SURFACE, radius=14, stroke=BORDER, stroke_w=1)
    inner = frame(c, "StatInner", w - 32, None, layout="vertical", gap=6,
                  padding=[18, 16, 18, 16])
    text(inner, label.upper(), size=11, style="Semi Bold", fill=MUTED, spacing=1.2)
    text(inner, value, size=30, style="Bold", family=DISPLAY, fill=INK, width=w - 64,
         lh="110%")
    text(inner, sub, size=13, fill=MUTED, width=w - 64, lh="140%")
    return c

def sidebar(parent, title, items, active):
    # padding on the sidebar itself: a nested wrapper frame paints white and
    # covers the dark background (found by screenshot, 9 Dec 2026).
    s = frame(parent, "Sidebar", 260, None, layout="vertical", gap=4, fill=DARKBG,
              padding=[24, 16, 24, 16])
    text(s, title, size=18, style="Bold", family=DISPLAY, fill=DARKINK)
    for it in items:
        on = (it == active)
        row = frame(s, f"Side-{it[:12]}", 228, 44, layout="horizontal", gap=10,
                    fill=DARKGOLD if on else DARKBG, radius=10, fill_w=True)
        text(row, it, size=14, style="Semi Bold" if on else "Regular",
             fill=INK if on else DARKMUTED)
    return s

def table_head(parent, cols, w=1100):
    h = frame(parent, "TableHead", w, 44, layout="horizontal", gap=16, fill=WARM,
              radius=8)
    for c, cw in cols:
        text(h, c.upper(), size=11, style="Semi Bold", fill=MUTED, width=cw, spacing=1.0)
    return h

def table_row(parent, cells, w=1100, fill=None):
    r = frame(parent, "TableRow", w, 52, layout="horizontal", gap=16,
              fill=fill or SURFACE, radius=8, stroke=BORDER, stroke_w=1)
    for val, cw in cells:
        text(r, val, size=14, fill=INK, width=cw)
    return r

def build_shop():
    page = frame(None, "02 Shop", PAGE_W, None, layout="vertical", gap=0, fill=BG)
    kente_strip(page, PAGE_W, 6)
    header(page)
    body = frame(page, "ShopBody", PAGE_W, None, layout="vertical", gap=28,
                 padding=[56, MARGIN, 72, MARGIN])
    eyebrow(body, "Catalogue")
    text(body, "Collections & Shop", size=44, style="Bold", family=DISPLAY, fill=INK)
    text(body, "Every price below is indicative until the gallery confirms its official price list.",
         size=15, fill=MUTED, width=900)
    filters = frame(body, "Filters", CONTENT, None, layout="horizontal", gap=12)
    for f in ("All", "Kente Cloth", "Engagement & Wedding", "Graduation", "Accessories",
              "Female Cloth", "Royal Regalia", "Ready-to-Ship"):
        pill = frame(filters, f"Filter-{f[:10]}", round(len(f) * 7.5) + 36, 40,
                     layout="horizontal", gap=8,
                     fill=GOLD if f == "All" else SURFACE, radius=999,
                     stroke=None if f == "All" else BORDER, stroke_w=1,
                     padding=[8, 14, 8, 14])
        text(pill, f, size=13, style="Semi Bold", fill=INK if f == "All" else MUTED)
    for row in range(3):
        grid = frame(body, f"ShopGrid{row+1}", CONTENT, None, layout="horizontal", gap=24)
        for p in PRODUCTS[row*4:(row+1)*4]:
            product_card(grid, p)
    footer(page)
    return page

def build_product():
    page = frame(None, "03 Product", PAGE_W, None, layout="vertical", gap=0, fill=BG)
    kente_strip(page, PAGE_W, 6)
    header(page)
    body = frame(page, "ProductBody", PAGE_W, None, layout="vertical", gap=24,
                 padding=[40, MARGIN, 72, MARGIN])
    text(body, "Shop  /  Kente Cloth  /  Royal Kente Cloth", size=13, fill=MUTED)
    main = frame(body, "ProductMain", CONTENT, None, layout="horizontal", gap=64)
    photo(main, 560, 640, "product-royal-gold.jpg", radius=16)
    buy = frame(main, "BuyPanel", 624, None, layout="vertical", gap=16)
    text(buy, "ROYAL COLLECTION", size=12, style="Semi Bold", fill=RED, spacing=1.5)
    text(buy, "Royal Kente Cloth", size=40, style="Bold", family=DISPLAY, fill=INK)
    text(buy, "A richer, heavier weave in royal colourways — our finest full cloth.",
         size=16, fill=MUTED, width=600, lh="150%")
    prow = frame(buy, "PriceRow", 624, None, layout="horizontal", gap=12)
    text(prow, "GH₵3,200", size=32, style="Bold", family=DISPLAY, fill=INK)
    text(prow, "per 8-yard cloth", size=14, fill=MUTED)
    text(buy, "In stock — 6 woven and ready", size=14, style="Semi Bold", fill=GREEN)
    input_row(buy, "Dominant colour", "Gold dominant  ▾", w=624)
    input_row(buy, "Pattern", "Bold blocks  ▾", w=624)
    input_row(buy, "Length", "8 yards  ▾", w=624)
    btns = frame(buy, "BuyBtns", 624, None, layout="horizontal", gap=16)
    button(btns, "Add to cart")
    button(btns, "Ask on WhatsApp", bg=GREEN, fg="#FFFFFF")
    prod = frame(buy, "ProductionBox", 624, None, layout="vertical", gap=8,
                 fill=WARM, radius=12, padding=[18, 16, 18, 16])
    text(prod, "PRODUCTION & DELIVERY", size=11, style="Semi Bold", fill=RED, spacing=1.2)
    for ln in (
        "Production: 8–10+ weeks (royal / chiefly regalia, heavy double-weave).",
        "Starts only after a 70% deposit AND your written approval of the final design.",
        "Order 3–4 months ahead. Peak seasons add 1–2 weeks.",
        "Shipping: Accra & Kumasi 1–2 days · Other regions 2–4 days · Worldwide 4–7 days.",
        "Custom orders are final sale once weaving begins. Read the full Terms & Conditions →",
    ):
        text(prod, "•  " + ln, size=14, fill=INK, width=560, lh="150%")
    footer(page)
    return page

def build_customizer():
    page = frame(None, "04 Customizer", PAGE_W, None, layout="vertical", gap=0, fill=BG)
    kente_strip(page, PAGE_W, 6)
    header(page)
    body = frame(page, "StudioBody", PAGE_W, None, layout="vertical", gap=24,
                 padding=[40, MARGIN, 72, MARGIN])
    eyebrow(body, "Customizer · Adwinasa")
    text(body, "Design your kente — Adwinasa", size=40, style="Bold", family=DISPLAY, fill=INK)
    chip = frame(body, "EntChip", 640, 40, layout="horizontal", gap=10, fill=WARM,
                 radius=999, padding=[8, 18, 8, 18])
    text(chip, "Entitlement: AVAILABLE — one customization included with your order",
         size=13, style="Semi Bold", fill=GREEN)
    main = frame(body, "StudioMain", CONTENT, None, layout="horizontal", gap=48)
    prev = frame(main, "PreviewPane", 640, None, layout="vertical", gap=16)
    # fabric preview: woven strip pattern built from rects
    fab = frame(prev, "FabricPreview", 640, 420, layout="horizontal", gap=0, radius=16)
    for i, c in enumerate((GOLD, RED, GREEN, INK, GOLD, RED, GREEN, INK)):
        a = _as()
        step("node.create", {"type": "rectangle", "parent": fab, "width": 80,
                             "height": 420, "props": {"fill": c, "sizingH": "fill",
                                                    "sizingV": "fixed"}}, a)
    text(prev, "Preview is a guide, not a colour-matched proof. Accuracy depends on the supplied artwork quality.",
         size=13, fill=MUTED, width=640, lh="150%")
    cmp = frame(prev, "CompareRow", 640, None, layout="horizontal", gap=16)
    for label in ("Combination A — Royal Gold", "Combination B — Forest"):
        mini = frame(cmp, f"Mini-{label[:4]}", 312, 120, layout="vertical", gap=8,
                     fill=SURFACE, radius=12, stroke=BORDER, stroke_w=1)
        text(mini, label, size=13, style="Semi Bold", fill=INK)
        text(mini, "Gold #C9A227 · Red #8C1D18 · Green #1E5B3C", size=12, fill=MUTED)
    tools = frame(main, "ToolsPane", 560, None, layout="vertical", gap=16)
    text(tools, "Colours", size=20, style="Bold", family=DISPLAY, fill=INK)
    spec = frame(tools, "Spectrum", 560, 48, layout="horizontal", gap=0, radius=10)
    for c in ("#E63946", "#F4A261", "#E9C46A", "#2A9D8F", "#1D3557", "#6D28D9"):
        a = _as()
        step("node.create", {"type": "rectangle", "parent": spec, "width": 93,
                             "height": 48, "props": {"fill": c, "sizingH": "fill",
                                                    "sizingV": "fixed"}}, a)
    input_row(tools, "HEX", "#C9A227", w=560)
    input_row(tools, "RGB", "201 · 162 · 39", w=560)
    text(tools, "Apply to region:  Warp stripes  •  Weft blocks  •  Motif", size=14, fill=INK)
    text(tools, "Quick-pick (admin-configured)", size=13, style="Semi Bold", fill=MUTED)
    qp = frame(tools, "QuickPick", 560, None, layout="horizontal", gap=10)
    for c in (GOLD, RED, GREEN, INK, "#D9B84A", "#C0453D", "#3D8A63", "#E9C46A"):
        rect(qp, 36, 36, c, radius=8)
    btns = frame(tools, "StudioBtns", 560, None, layout="horizontal", gap=16)
    button(btns, "Save draft")
    button(btns, "Review & submit design")
    text(tools, "Saving a draft does not use your entitlement. Submitting consumes it — checked on the server.",
         size=13, fill=MUTED, width=560, lh="150%")
    footer(page)
    return page

def build_dashboard():
    page = frame(None, "05 Dashboard", PAGE_W, None, layout="horizontal", gap=0, fill=BG)
    sidebar(page, "My Dashboard", ["Overview", "My Profile", "My Orders",
            "My Consultations", "My Customizations", "My Submitted Designs",
            "Additional Requests", "Payment History", "Notifications"], "Overview")
    main = frame(page, "DashMain", PAGE_W - 260, None, layout="vertical", gap=24,
                 padding=[32, 40, 48, 40])
    text(main, "Good afternoon, Ama", size=32, style="Bold", family=DISPLAY, fill=INK)
    status = frame(main, "StatusStrip", 1100, 48, layout="horizontal", gap=12, fill=WARM,
                   radius=12)
    text(status, "Customization: AVAILABLE  ·  Entitlement: 1 available  ·  Orders: 2 in progress  ·  Payment: none due",
         size=14, style="Semi Bold", fill=INK)
    cards = frame(main, "DashCards", 1100, None, layout="horizontal", gap=20)
    for label, value, sub in (
        ("My orders", "3", "2 in progress · 1 delivered"),
        ("Consultations", "2", "Next: Sat 13 Dec, 10:00"),
        ("Customizations", "1", "Adwinasa — In Progress"),
        ("Notifications", "4", "2 unread"),
    ):
        stat_card(cards, label, value, sub, w=260)
    text(main, "Recent orders", size=20, style="Bold", family=DISPLAY, fill=INK)
    table_head(main, [("Reference", 180), ("Items", 320), ("Total", 140), ("Status", 160)])
    table_row(main, [("KK-2026-000431", 180), ("Royal Kente Cloth × 1", 320),
                     ("GH₵3,200", 140), ("Weaving", 160)])
    table_row(main, [("KK-2026-000388", 180), ("Graduation Stole × 2", 320),
                     ("GH₵1,700", 140), ("Ready", 160)])
    return page

def build_admin():
    page = frame(None, "06 Admin", PAGE_W, None, layout="horizontal", gap=0, fill=BG)
    sidebar(page, "Admin — Kwadat", ["Overview", "Customers", "Products & Fabric",
            "Consultations", "Customizations", "Orders", "Payments",
            "Design & Security", "Reports", "Settings", "Audit Log"], "Overview")
    main = frame(page, "AdminMain", PAGE_W - 260, None, layout="vertical", gap=24,
                 padding=[32, 40, 48, 40])
    top = frame(main, "AdminTop", 1100, None, layout="horizontal", gap=16)
    text(top, "Overview", size=32, style="Bold", family=DISPLAY, fill=INK)
    spacer_fill(top)
    role = frame(top, "RoleBadge", 210, 40, layout="horizontal", gap=8, fill=GOLD,
                 radius=999, padding=[8, 16, 8, 16])
    text(role, "Super Administrator", size=13, style="Semi Bold", fill=INK)
    cards = frame(main, "AdminCards", 1100, None, layout="horizontal", gap=20)
    for label, value, sub in (
        ("Customers", "6 registered · 4 guest", "2 new this week"),
        ("Orders", "12 total · GH₵38,400", "5 pending · 4 completed"),
        ("Payments", "9 ok · 2 pending · 1 failed", "Revenue GH₵26,880"),
        ("Consultations", "7 bookings", "3 upcoming this week"),
    ):
        stat_card(cards, label, value, sub, w=260)
    cards2 = frame(main, "AdminCards2", 1100, None, layout="horizontal", gap=20)
    for label, value, sub in (
        ("Customizations", "5 total", "2 pending · 1 submitted · 2 used"),
        ("Additional requests", "3", "1 pending review"),
        ("Entitlements", "4 active · 2 used", "1 revoked"),
        ("Action queue", "6 need attention", "2 bookings to confirm"),
    ):
        stat_card(cards2, label, value, sub, w=260)
    text(main, "Action queue — needs attention", size=20, style="Bold", family=DISPLAY, fill=INK)
    table_head(main, [("Action", 420), ("Ref", 180), ("Age", 120), ("Open", 120)])
    table_row(main, [("Confirm consultation booking", 420), ("BK-2026-0007", 180),
                     ("2h ago", 120), ("Review →", 120)])
    table_row(main, [("Review additional customization request", 420), ("CU-2026-0009", 180),
                     ("5h ago", 120), ("Review →", 120)])
    table_row(main, [("Verify Paystack payment", 420), ("PAY-2026-0014", 180),
                     ("1d ago", 120), ("Verify →", 120)])
    text(main, "Recent activity", size=20, style="Bold", family=DISPLAY, fill=INK)
    table_head(main, [("Activity", 420), ("By", 180), ("When", 120), ("", 120)])
    table_row(main, [("Order KK-2026-000431 moved to Weaving", 420), ("orders@kwadat.local", 180),
                     ("10:24", 120), ("", 120)])
    table_row(main, [("New customer registered — Ama Serwaa", 420), ("system", 180),
                     ("09:58", 120), ("", 120)])
    return page

def build_booking():
    page = frame(None, "07 Booking", PAGE_W, None, layout="vertical", gap=0, fill=BG)
    kente_strip(page, PAGE_W, 6)
    header(page)
    body = frame(page, "BookBody", PAGE_W, None, layout="vertical", gap=24,
                 padding=[56, MARGIN, 72, MARGIN])
    eyebrow(body, "Consultation")
    text(body, "Book a consultation", size=40, style="Bold", family=DISPLAY, fill=INK)
    text(body, "Talk through your cloth with the gallery — colours, patterns, occasion, timeline. No payment at booking.",
         size=16, fill=MUTED, width=900, lh="150%")
    main = frame(body, "BookMain", CONTENT, None, layout="horizontal", gap=64)
    cal = frame(main, "Calendar", 640, None, layout="vertical", gap=12)
    text(cal, "December 2026", size=20, style="Bold", family=DISPLAY, fill=INK)
    for week in range(2):
        row = frame(cal, f"CalRow{week}", 640, None, layout="horizontal", gap=8)
        for d in range(7):
            day = 14 + week * 7 + d
            sel = (day == 19)
            cell = frame(row, f"Day{day}", 84, 64, layout="vertical", gap=2,
                         fill=GOLD if sel else SURFACE, radius=10,
                         stroke=BORDER, stroke_w=1)
            text(cell, str(day), size=16, style="Semi Bold", fill=INK)
            text(cell, "4 slots" if (d % 2 == 0 or sel) else "Full", size=11,
                 fill=GREEN if (d % 2 == 0 or sel) else MUTED)
    form = frame(main, "BookForm", 544, None, layout="vertical", gap=16)
    text(form, "Saturday 19 December — 10:00", size=18, style="Bold", family=DISPLAY, fill=INK)
    input_row(form, "Full name", "Ama Serwaa", w=544)
    input_row(form, "WhatsApp number", "+233 24 000 0000", w=544)
    input_row(form, "Fabric design (optional)", "Adwinasa  ▾", w=544)
    input_row(form, "What do you need?", "Wedding kente for June — bride & groom sets…", w=544)
    button(form, "Confirm booking — BK reference issued")
    text(form, "You will get a booking reference (BK-YYYY-XXXXXX) and a confirmation. Statuses: Pending Confirmation → Confirmed → Rescheduled → Completed → Cancelled.",
         size=13, fill=MUTED, width=544, lh="150%")
    footer(page)
    return page

def build_auth():
    page = frame(None, "08 Auth", PAGE_W, None, layout="vertical", gap=0, fill=BG)
    kente_strip(page, PAGE_W, 6)
    header(page)
    body = frame(page, "AuthBody", PAGE_W, None, layout="vertical", gap=0,
                 padding=[72, MARGIN, 96, MARGIN])
    wrap = frame(body, "AuthWrap", 480, None, layout="vertical", gap=20)
    logo(wrap, height=64)
    text(wrap, "Welcome back", size=36, style="Bold", family=DISPLAY, fill=INK)
    text(wrap, "Sign in to your Kwadat account to track orders, bookings and customizations.",
         size=15, fill=MUTED, width=480, lh="150%")
    input_row(wrap, "Email", "ama@example.com", w=480)
    input_row(wrap, "Password", "••••••••", w=480)
    button(wrap, "Sign in")
    text(wrap, "Forgot your password?  ·  No account? Register", size=14, fill=RED)
    demo = frame(wrap, "DemoBox", 480, None, layout="vertical", gap=8, fill=WARM,
                 radius=12, padding=[18, 16, 18, 16])
    text(demo, "DEMO LOGINS", size=11, style="Semi Bold", fill=RED, spacing=1.2)
    for ln in ("Customer: ama@example.com / kwadat-demo-2026",
               "Super Admin: super@kwadat.local / kwadat-demo-2026",
               "Order Manager: orders@kwadat.local / kwadat-demo-2026"):
        text(demo, ln, size=13, fill=INK, width=420)
    footer(page)
    return page

def build_terms():
    page = frame(None, "09 Terms", PAGE_W, None, layout="vertical", gap=0, fill=BG)
    kente_strip(page, PAGE_W, 6)
    header(page)
    body = frame(page, "TermsBody", PAGE_W, None, layout="vertical", gap=20,
                 padding=[56, MARGIN, 72, MARGIN])
    eyebrow(body, "Effective 30 November 2026")
    text(body, "Terms & Conditions", size=44, style="Bold", family=DISPLAY, fill=INK)
    text(body, "Production, shipping & returns — Kwadat Kente Gallery Ltd. P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana. Studio: 54 Cactus Street, Teshie Nungua Estates, Accra — GPS GZ 027-4626. kwadat.kente@gmail.com · +233 594064096 · 030 295 3627.",
         size=15, fill=MUTED, width=1000, lh="160%")
    for title, lines in (
        ("1. Handwoven Production Timelines", [
            "Female Kente Cloth (Standard 3-Piece Set / Slit & Kaba Strips): 6 to 8 weeks.",
            "Male Kente Cloth (Full Cloth / 18-Strip Wrap): 8 to 10 weeks.",
            "Graduation Stoles & Baby Cloths: 3 to 5 weeks. Royal & Chiefly Regalia: 8 to 10 weeks or longer.",
            "Production starts only after a 70% deposit AND written approval of the final design, colour palette and pattern layout.",
            "Peak seasons add 1–2 weeks. Order 3–4 months ahead of your event."]),
        ("2. Customizations, Order Changes & Cancellations", [
            "Changes only within 48 hours of deposit payment. Once the yarn is set on the loom, no alterations can be made.",
            "Cancellation within 48 hours: refund minus a 35% fee. After 48 hours: strictly non-refundable."]),
        ("3. Balance Payment & Shipping Timelines", [
            "Balance + shipping cleared before dispatch, after Kwadat sends photos/videos of the finished cloth.",
            "Accra & Kumasi 1–2 business days · Other regions 2–4 days · Worldwide 4–7 business days via DHL Express / FedEx / UPS, tracked.",
            "Customs, duties & taxes are the buyer's responsibility."]),
        ("4. Event Deadlines & Rush Order Policy", [
            "Rush orders (1–2 weeks faster): 25%–35% fee where available, subject to weaver availability."]),
        ("5. Returns, Refunds & Exchanges Policy", [
            "Custom & personalised orders: final sale once weaving begins.",
            "Ready-to-ship pieces: exchange/return within 7 days of delivery if unused, unwashed, uncut and in original packaging. Return shipping is the buyer's cost.",
            "Defects: report within 48 hours of delivery with photo/video evidence."]),
        ("6. Contact & Client Support", [
            "Email kwadat.kente@gmail.com · Phone / WhatsApp +233 594064096 · Studio 54 Cactus Street, Teshie Nungua Estates, Accra. GZ 027-4626.",
            "Payment of a deposit or invoice confirms acceptance of these Terms & Conditions."]),
    ):
        sec = frame(body, f"Terms-{title[:8]}", CONTENT, None, layout="vertical", gap=10)
        text(sec, title, size=22, style="Bold", family=DISPLAY, fill=INK)
        for ln in lines:
            text(sec, "•  " + ln, size=15, fill=INK, width=1000, lh="160%")
    footer(page)
    return page

FRAMES = {"home": build_home, "shop": build_shop, "product": build_product,
          "customizer": build_customizer, "dashboard": build_dashboard,
          "admin": build_admin, "booking": build_booking, "auth": build_auth,
          "terms": build_terms}

# ---- tokens script (first run only) ----
def tokens_steps():
    return [
        {"command": "variable.createCollection",
         "params": {"name": "Theme", "modes": ["Light", "Dark"]}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "color/bg", "type": "color",
                    "values": {"Light": BG, "Dark": DARKBG}}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "color/surface", "type": "color",
                    "values": {"Light": SURFACE, "Dark": DARKSURF}}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "color/ink", "type": "color",
                    "values": {"Light": INK, "Dark": DARKINK}}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "color/muted", "type": "color",
                    "values": {"Light": MUTED, "Dark": DARKMUTED}}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "color/accent", "type": "color",
                    "values": {"Light": GOLD, "Dark": DARKGOLD}}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "color/accent-deep", "type": "color",
                    "values": {"Light": RED, "Dark": "#C0453D"}}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "color/green", "type": "color",
                    "values": {"Light": GREEN, "Dark": "#3D8A63"}}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "color/border", "type": "color",
                    "values": {"Light": BORDER, "Dark": DARKBORDER}}},
        {"command": "variable.create",
         "params": {"collection": "Theme", "name": "radius/card", "type": "number", "value": 16}},
    ]

def run_cli(steps, infile, outfile):
    path = os.path.join(TMP, f"steps-{os.path.basename(outfile)}.json")
    with open(path, "w") as f:
        json.dump(steps, f)
    cmd = [CLI, "run", path, "--out", outfile]
    if infile:
        cmd += ["--in", infile]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
    print(r.stdout[-2000:])
    if r.returncode != 0:
        print("STDERR:", r.stderr[-2000:])
        raise SystemExit(f"figcraft run failed for {outfile}")

def main():
    args = sys.argv[1:]
    fresh = "--fresh" in args
    want = [a for a in args if a != "--fresh"] or list(FRAMES)
    if fresh:
        # --fresh deletes the whole file: always rebuild ALL frames, or the
        # unlisted ones are lost (happened 9 Dec 2026: --fresh admin dashboard
        # home wiped shop/product/customizer/booking/auth/terms).
        want = list(FRAMES)
    if fresh and os.path.exists(FIG):
        os.remove(FIG)
        print("fresh rebuild: removed", FIG)
    cur = FIG if os.path.exists(FIG) else None
    if cur is None:
        run_cli(tokens_steps(), None, FIG)
        cur = FIG
    for name in want:
        if name not in FRAMES:
            print(f"unknown frame: {name}"); continue
        global _steps, _n
        _steps = []; _n = [0]
        FRAMES[name]()
        out = os.path.join(TMP, f"{name}.figcraft")
        run_cli(_steps, cur, out)
        shutil.move(out, FIG)
        cur = FIG
        print(f"frame {name}: {len(_steps)} steps -> {FIG}")
        r = subprocess.run([CLI, "info", FIG], capture_output=True, text=True)
        print(r.stdout[:600])

if __name__ == "__main__":
    main()
