// Kwadat Kente Gallery — demo seed. Writes data/db.json (+ protected originals).
// Run: npm run seed   (safe to re-run; it rewrites the demo store)
// Passwords: scrypt hashes, format scrypt:<salt>:<key> — same scheme as src/lib/auth.ts
// Demo logins: admins + customers, password "kwadat-demo-2026".
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DATA = path.join(ROOT, "data");
fs.mkdirSync(path.join(DATA, "protected"), { recursive: true });

const DEMO_PASSWORD = "kwadat-demo-2026";
function hash(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `scrypt:${salt}:${key}`;
}
const HPW = hash(DEMO_PASSWORD);

let n = 0;
const id = (p) => `${p}-${String(++n).padStart(4, "0")}`;
const iso = (s) => new Date(s).toISOString();
const d = (s) => iso(s);

const COLOURWAYS = ["Gold dominant", "Red dominant", "Green dominant", "Black dominant", "Multi-colour"];
const PATTERNS = ["Classic stripes", "Bold blocks", "Diamond motif", "Fine lines"];

const products = [
  { id: "classic-kente-cloth", name: "Classic Kente Cloth", category: "Kente Cloth", collection: "Classic", price: 1500, unit: "per 6-yard cloth", stock: 12, featured: true, image: "/images/product-classic.jpg", shortLine: "The everyday classic — gold, red and green on the wooden loom.", description: "A hand-woven classic kente cloth in the gold, red and green colourway. Woven strip by strip on the wooden treadle loom and joined into a full 6-yard cloth. (Description wording is a placeholder — Eric to supply the final wording.)", timeline: "8–10 weeks (male full cloth, 18-strip); female 3-piece Slit & Kaba 6–8 weeks", colourways: COLOURWAYS, patterns: PATTERNS, lengths: ["4 yards", "6 yards", "8 yards"] },
  { id: "royal-kente-cloth", name: "Royal Kente Cloth", category: "Kente Cloth", collection: "Royal", price: 3200, unit: "per 8-yard cloth", stock: 6, featured: true, image: "/images/product-royal-gold.jpg", shortLine: "Heavy double-weave in royal gold — for durbars and chiefly occasions.", description: "A heavy double-weave royal cloth in gold-dominant colours, woven for durbars and chiefly occasions. (Description wording is a placeholder — Eric to supply the final wording.)", timeline: "8–10+ weeks (royal / chiefly regalia, heavy double-weave)", colourways: ["Gold dominant", "Red dominant", "Multi-colour"], patterns: ["Bold blocks", "Diamond motif"], lengths: ["6 yards", "8 yards"] },
  { id: "engagement-kente-set", name: "Engagement Kente Set", category: "Engagement & Wedding", collection: "Ceremony", price: 4800, unit: "per couple set", stock: 4, featured: true, image: "/images/product-heritage.jpg", shortLine: "Matching cloths for bride and groom — woven as one set.", description: "A matching engagement set: a 3-piece Slit & Kaba for the bride and a full cloth for the groom, woven in the same colourway. (Description wording is a placeholder.)", timeline: "8–10 weeks (couple order follows the longest timeline)", colourways: COLOURWAYS, patterns: PATTERNS, lengths: ["Couple set"] },
  { id: "wedding-kente-set", name: "Wedding Kente Set — Bride & Groom", category: "Engagement & Wedding", collection: "Ceremony", price: 6000, unit: "per couple set", stock: 3, featured: true, image: "/images/product-kumasi-queen.jpg", shortLine: "The full wedding set — bride, groom, one colourway, one story.", description: "The full wedding set for bride and groom, woven to order in your chosen colourway and pattern. (Description wording is a placeholder.)", timeline: "8–10 weeks (couple order follows the longest timeline)", colourways: COLOURWAYS, patterns: PATTERNS, lengths: ["Couple set"] },
  { id: "graduation-stole", name: "Graduation Stole", category: "Graduation", collection: "Graduation", price: 850, unit: "each", stock: 20, featured: false, image: "/images/product-elegant.jpg", shortLine: "Woven stole in your school colours — names and year woven in.", description: "A hand-woven graduation stole, available in your school colours with the graduation year woven in on request. (Description wording is a placeholder.)", timeline: "3–5 weeks", colourways: ["Gold dominant", "Red dominant", "Green dominant", "Black dominant"], patterns: ["Classic stripes", "Fine lines"], lengths: ["Standard"] },
  { id: "graduation-sash", name: "Graduation Sash", category: "Graduation", collection: "Graduation", price: 800, unit: "each", stock: 20, featured: false, image: "/images/product-beaded.jpg", shortLine: "A woven sash for the big day — light, bright, made to be kept.", description: "A hand-woven graduation sash in your chosen colourway. (Description wording is a placeholder.)", timeline: "3–5 weeks", colourways: ["Gold dominant", "Red dominant", "Green dominant", "Black dominant"], patterns: ["Classic stripes", "Diamond motif"], lengths: ["Standard"] },
  { id: "kente-shawl", name: "Kente Shawl", category: "Accessories", collection: "Classic", price: 900, unit: "each", stock: 15, featured: false, image: "/images/product-celebration.jpg", shortLine: "A single-piece shawl — the cloth, worn light.", description: "A single-piece kente shawl, woven to order. (Description wording is a placeholder.)", timeline: "6–8 weeks (single-piece cloth — timeline confirmed on enquiry)", colourways: COLOURWAYS, patterns: PATTERNS, lengths: ["Standard"] },
  { id: "kente-fabric-2yards", name: "Kente Fabric — 2 Yards", category: "Kente Cloth", collection: "Classic", price: 1000, unit: "per 2-yard piece", stock: 10, featured: false, image: "/images/fabrics-display.jpg", shortLine: "Fabric by the piece — cut from the loom for your tailor.", description: "Kente fabric sold by the 2-yard piece, for your own tailor. Photo shows the fabric display (atmosphere) — the piece itself is cut to order. (Description wording is a placeholder.)", timeline: "Timeline confirmed on enquiry (fabric by the piece)", colourways: COLOURWAYS, patterns: PATTERNS, lengths: ["2 yards"] },
  { id: "female-slit-kaba", name: "Female Slit & Kaba Set (3-piece)", category: "Female Cloth", collection: "Ceremony", price: 4200, unit: "per 3-piece set", stock: 5, featured: false, image: "/images/product-kumasi-queen.jpg", shortLine: "Slit, kaba and cloth — the full three-piece set.", description: "A three-piece Slit & Kaba set: slit, kaba and matching cloth, woven in your colourway. (Description wording is a placeholder.)", timeline: "6–8 weeks", colourways: COLOURWAYS, patterns: PATTERNS, lengths: ["3-piece set"] },
  { id: "baby-christening-cloth", name: "Baby Christening Cloth", category: "Ceremony", collection: "Ceremony", price: 1200, unit: "each", stock: 8, featured: false, image: "/images/occasion-family.jpg", shortLine: "Soft, small and woven for the naming day.", description: "A small hand-woven cloth for a baby's christening or outdooring, with the date woven in on request. (Description wording is a placeholder.)", timeline: "3–5 weeks", colourways: ["Gold dominant", "Red dominant", "Green dominant", "Multi-colour"], patterns: ["Classic stripes", "Fine lines"], lengths: ["Standard"] },
  { id: "royal-regalia-asasia", name: "Royal Regalia — Asasia (Heavy Double-Weave)", category: "Royal Regalia", collection: "Royal", price: 9500, unit: "per cloth", stock: 2, featured: false, image: "/images/product-royal-gold.jpg", shortLine: "Heavy double-weave Asasia — for chiefs and royalty.", description: "Heavy double-weave Asasia regalia, woven for chiefs and royalty. Oversized ceremonial cloths confirmed on consultation. (Description wording is a placeholder.)", timeline: "8–10+ weeks (or longer for oversized ceremonial cloths)", colourways: ["Gold dominant", "Red dominant", "Multi-colour"], patterns: ["Bold blocks", "Diamond motif"], lengths: ["Standard", "Oversized"] },
  { id: "ready-classic-cloth", name: "Ready-to-Ship Classic Cloth", category: "Ready-to-Ship", collection: "Classic", price: 1800, unit: "per 6-yard cloth", stock: 7, featured: false, image: "/images/product-classic.jpg", shortLine: "Already woven and ready — ships in 1–2 days.", description: "A classic cloth already woven and ready to ship — the only returnable category (7 days, unused). (Description wording is a placeholder.)", timeline: "Ships in 1–2 days", colourways: ["Gold dominant", "Red dominant", "Green dominant"], patterns: ["Classic stripes", "Bold blocks"], lengths: ["6 yards"] },
].map((p) => ({ ...p, active: true }));

const categories = [
  { id: "cat-kente", name: "Kente Cloth", slug: "kente-cloth" },
  { id: "cat-engagement", name: "Engagement & Wedding", slug: "engagement-wedding" },
  { id: "cat-graduation", name: "Graduation", slug: "graduation" },
  { id: "cat-accessories", name: "Accessories", slug: "accessories" },
  { id: "cat-female", name: "Female Cloth", slug: "female-cloth" },
  { id: "cat-ceremony", name: "Ceremony", slug: "ceremony" },
  { id: "cat-royal", name: "Royal Regalia", slug: "royal-regalia" },
  { id: "cat-ready", name: "Ready-to-Ship", slug: "ready-to-ship" },
];
const collections = [
  { id: "col-classic", name: "Classic", slug: "classic", description: "The everyday classics — gold, red and green." },
  { id: "col-royal", name: "Royal", slug: "royal", description: "Heavy double-weave for durbars and royalty." },
  { id: "col-ceremony", name: "Ceremony", slug: "ceremony", description: "Engagements, weddings, christenings." },
  { id: "col-graduation", name: "Graduation", slug: "graduation", description: "Stoles and sashes for the big day." },
];

const REGIONS = [
  { key: "warp", label: "Warp stripes", defaultColour: "#C9A227" },
  { key: "weft", label: "Weft blocks", defaultColour: "#8C1D18" },
  { key: "motif", label: "Motif", defaultColour: "#1E5B3C" },
];
const patterns = [
  { id: "adwinasa", name: "Adwinasa", category: "Classic", description: "“All motifs are used up” — the classic all-over pattern.", regions: REGIONS, preview: "adwinasa", active: true },
  { id: "sika-futuro", name: "Sika Futuro", category: "Royal", description: "“Gold dust” — gold-dominant blocks for celebration.", regions: REGIONS, preview: "sika-futuro", active: true },
  { id: "emaa-da", name: "Emaa Da", category: "Classic", description: "“It has never happened before” — bold, novel blocks.", regions: REGIONS, preview: "emaa-da", active: true },
  { id: "obaakofo-mmu-man", name: "Obaakofo Mmu Man", category: "Ceremony", description: "“One person does not rule a nation” — shared, democratic motif.", regions: REGIONS, preview: "obaakofo", active: true },
  { id: "fathia-fata-nkrumah", name: "Fathia Fata Nkrumah", category: "Royal", description: "“Fathia is a good wife for Nkrumah” — the famous wedding pattern.", regions: REGIONS, preview: "fathia", active: true },
  { id: "oyokoman", name: "Oyokoman", category: "Ceremony", description: "The Oyoko clan pattern — diamond motif, deep colours.", regions: REGIONS, preview: "oyokoman", active: true },
];

const palettes = [
  { id: "pal-classic", name: "Kente Classic", colours: ["#C9A227", "#8C1D18", "#1E5B3C", "#141210"], adminConfigured: true },
  { id: "pal-sunset", name: "Sunset", colours: ["#E07840", "#F2C14E", "#8C1D18", "#F5E6C8"], adminConfigured: true },
  { id: "pal-royal", name: "Royal", colours: ["#C9A227", "#6B1D5A", "#141210", "#F5E6C8"], adminConfigured: true },
  { id: "pal-earth", name: "Earth", colours: ["#7A5C2E", "#3D5A2E", "#C9A227", "#141210"], adminConfigured: true },
  { id: "pal-ocean", name: "Ocean", colours: ["#1F4E79", "#3D8A63", "#F5E6C8", "#141210"], adminConfigured: true },
  { id: "pal-festival", name: "Festival", colours: ["#E0393E", "#F2C14E", "#1E5B3C", "#6B1D5A"], adminConfigured: true },
  { id: "pal-monochrome", name: "Monochrome", colours: ["#141210", "#5C554A", "#C9BFA9", "#FAF6EF"], adminConfigured: true },
];

const customers = [
  { id: "cu-abena", name: "Abena Mensah", email: "abena@demo.local", phone: "+233 24 111 2222", passwordHash: HPW, guest: false, status: "active", address: "East Legon, Accra", createdAt: d("2026-11-04T09:12:00Z") },
  { id: "cu-kwame", name: "Kwame Asante", email: "kwame@demo.local", phone: "+233 20 333 4444", passwordHash: HPW, guest: false, status: "active", address: "Asokwa, Kumasi", createdAt: d("2026-11-08T14:40:00Z") },
  { id: "cu-ama", name: "Ama Serwaa", email: "ama@demo.local", phone: "+233 55 666 7777", passwordHash: HPW, guest: false, status: "active", address: "Osu, Accra", createdAt: d("2026-11-12T11:05:00Z") },
  { id: "cu-yaw", name: "Yaw Boateng", email: "yaw@demo.local", phone: "+233 27 888 9999", passwordHash: HPW, guest: false, status: "active", address: "Tema, Accra", createdAt: d("2026-11-18T16:22:00Z") },
  { id: "cu-efua", name: "Efua Owusu", email: "efua@demo.local", phone: "+233 24 555 1212", passwordHash: HPW, guest: false, status: "active", address: "Cantonments, Accra", createdAt: d("2026-11-21T10:31:00Z") },
  { id: "cu-kofi", name: "Kofi Mensah", email: "kofi@demo.local", phone: "+233 50 777 3434", passwordHash: HPW, guest: false, status: "active", address: "Dansoman, Accra", createdAt: d("2026-12-02T09:00:00Z") },
  { id: "cu-adwoa", name: "Adwoa Frimpong", email: "adwoa.frimpong@gmail.com", phone: "+44 7700 900123", passwordHash: null, guest: true, status: "active", address: "London, UK", createdAt: d("2026-11-25T13:15:00Z") },
  { id: "cu-chidi", name: "Chidi Okafor", email: "chidi.okafor@gmail.com", phone: "+234 803 555 6789", passwordHash: null, guest: true, status: "active", address: "Lekki, Lagos, Nigeria", createdAt: d("2026-12-01T18:44:00Z") },
  { id: "cu-sarah", name: "Sarah Johnson", email: "sarah.johnson@gmail.com", phone: "+1 416 555 0192", passwordHash: null, guest: true, status: "active", address: "Toronto, Canada", createdAt: d("2026-12-05T20:10:00Z") },
];

const admins = [
  { id: "ad-super", name: "Abena Kwadat", email: "super@kwadat.local", passwordHash: HPW, role: "super-admin", active: true, createdAt: d("2026-11-01T08:00:00Z") },
  { id: "ad-content", name: "Efua Asante", email: "content@kwadat.local", passwordHash: HPW, role: "product-manager", active: true, createdAt: d("2026-11-01T08:00:00Z") },
  { id: "ad-orders", name: "Yaw Mensah", email: "orders@kwadat.local", passwordHash: HPW, role: "order-manager", active: true, createdAt: d("2026-11-01T08:00:00Z") },
  { id: "ad-consult", name: "Akosua Frimpong", email: "consult@kwadat.local", passwordHash: HPW, role: "consultation-manager", active: true, createdAt: d("2026-11-01T08:00:00Z") },
  { id: "ad-custom", name: "Kofi Owusu", email: "custom@kwadat.local", passwordHash: HPW, role: "customization-manager", active: true, createdAt: d("2026-11-01T08:00:00Z") },
];

// --- orders (12) ---
const SHIPPING = { Accra: 50, Kumasi: 80, "Elsewhere in Ghana": 120, "Outside Ghana": 350 }; // PLACEHOLDER amounts
function mkOrder(ref, customerId, name, email, phone, area, address, items, status, stage, method, created, depositPaidPct = 1) {
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const shipping = SHIPPING[area];
  const total = subtotal + shipping;
  const depositDue = Math.round(total * 0.7);
  const depositPaid = depositPaidPct === 1 ? depositDue : 0;
  const balanceDue = total - depositPaid + 0; // balance = 30% + shipping, simplified: total - depositPaid
  return { id: id("or"), ref, customerId, customerName: name, customerEmail: email, customerPhone: phone, deliveryAddress: address, deliveryArea: area, items, subtotal, shipping, total, depositDue, depositPaid, balanceDue: total - depositPaid, status, productionStage: stage, paymentMethod: method, termsAccepted: true, createdAt: d(created), updatedAt: d(created) };
}
const it = (productId, name, colourway, pattern, length, qty, unitPrice) => ({ productId, name, colourway, pattern, length, quantity: qty, unitPrice, lineTotal: qty * unitPrice });
const orders = [
  mkOrder("KK-2026-000001", "cu-abena", "Abena Mensah", "abena@demo.local", "+233 24 111 2222", "Accra", "East Legon, Accra", [it("engagement-kente-set", "Engagement Kente Set", "Gold dominant", "Diamond motif", "Couple set", 1, 4800)], "processing", "Weaving", "momo-mtn", "2026-11-06T10:00:00Z"),
  mkOrder("KK-2026-000002", "cu-kwame", "Kwame Asante", "kwame@demo.local", "+233 20 333 4444", "Kumasi", "Asokwa, Kumasi", [it("classic-kente-cloth", "Classic Kente Cloth", "Red dominant", "Bold blocks", "6 yards", 1, 1500)], "completed", "Delivered", "momo-telecel", "2026-11-09T15:30:00Z"),
  mkOrder("KK-2026-000003", "cu-adwoa", "Adwoa Frimpong", "adwoa.frimpong@gmail.com", "+44 7700 900123", "Outside Ghana", "London, UK", [it("wedding-kente-set", "Wedding Kente Set — Bride & Groom", "Gold dominant", "Classic stripes", "Couple set", 1, 6000)], "processing", "Weaving", "card", "2026-11-14T09:20:00Z"),
  mkOrder("KK-2026-000004", "cu-ama", "Ama Serwaa", "ama@demo.local", "+233 55 666 7777", "Accra", "Osu, Accra", [it("female-slit-kaba", "Female Slit & Kaba Set (3-piece)", "Multi-colour", "Diamond motif", "3-piece set", 1, 4200)], "pending", "Received", "momo-mtn", "2026-11-20T12:00:00Z", 0),
  mkOrder("KK-2026-000005", "cu-yaw", "Yaw Boateng", "yaw@demo.local", "+233 27 888 9999", "Accra", "Tema, Accra", [it("graduation-stole", "Graduation Stole", "Gold dominant", "Fine lines", "Standard", 2, 850), it("graduation-sash", "Graduation Sash", "Gold dominant", "Classic stripes", "Standard", 2, 800)], "completed", "Delivered", "momo-airteltigo", "2026-11-22T08:45:00Z"),
  mkOrder("KK-2026-000006", "cu-chidi", "Chidi Okafor", "chidi.okafor@gmail.com", "+234 803 555 6789", "Outside Ghana", "Lekki, Lagos, Nigeria", [it("royal-kente-cloth", "Royal Kente Cloth", "Gold dominant", "Bold blocks", "8 yards", 1, 3200)], "processing", "Ready", "card", "2026-11-26T17:10:00Z"),
  mkOrder("KK-2026-000007", "cu-efua", "Efua Owusu", "efua@demo.local", "+233 24 555 1212", "Accra", "Cantonments, Accra", [it("baby-christening-cloth", "Baby Christening Cloth", "Green dominant", "Fine lines", "Standard", 1, 1200)], "cancelled", "Received", "momo-mtn", "2026-11-28T11:00:00Z", 0),
  mkOrder("KK-2026-000008", "cu-sarah", "Sarah Johnson", "sarah.johnson@gmail.com", "+1 416 555 0192", "Outside Ghana", "Toronto, Canada", [it("kente-shawl", "Kente Shawl", "Multi-colour", "Diamond motif", "Standard", 1, 900)], "processing", "Shipped", "card", "2026-12-01T14:25:00Z"),
  mkOrder("KK-2026-000009", "cu-abena", "Abena Mensah", "abena@demo.local", "+233 24 111 2222", "Accra", "East Legon, Accra", [it("ready-classic-cloth", "Ready-to-Ship Classic Cloth", "Gold dominant", "Classic stripes", "6 yards", 1, 1800)], "completed", "Delivered", "momo-mtn", "2026-12-03T10:05:00Z"),
  mkOrder("KK-2026-000010", "cu-kofi", "Kofi Mensah", "kofi@demo.local", "+233 50 777 3434", "Accra", "Dansoman, Accra", [it("kente-fabric-2yards", "Kente Fabric — 2 Yards", "Red dominant", "Bold blocks", "2 yards", 3, 1000)], "pending", "Received", "momo-telecel", "2026-12-06T09:40:00Z", 0),
  mkOrder("KK-2026-000011", "cu-kwame", "Kwame Asante", "kwame@demo.local", "+233 20 333 4444", "Kumasi", "Asokwa, Kumasi", [it("royal-regalia-asasia", "Royal Regalia — Asasia (Heavy Double-Weave)", "Gold dominant", "Diamond motif", "Standard", 1, 9500)], "processing", "Weaving", "momo-mtn", "2026-12-07T13:15:00Z"),
  mkOrder("KK-2026-000012", "cu-ama", "Ama Serwaa", "ama@demo.local", "+233 55 666 7777", "Accra", "Osu, Accra", [it("graduation-stole", "Graduation Stole", "Black dominant", "Classic stripes", "Standard", 1, 850)], "pending", "Received", "card", "2026-12-08T16:00:00Z", 0),
];

// --- payments (14) ---
let payN = 0;
function mkPay(purpose, orderId, custId, name, amount, method, status, created, verified = true, extra = {}) {
  payN++;
  return { id: id("py"), ref: `PAY-2026-${String(payN).padStart(6, "0")}`, purpose, orderId, customizationId: extra.customizationId ?? null, additionalRequestId: extra.additionalRequestId ?? null, customerId: custId, customerName: name, amount, method, status, providerRef: status === "successful" ? `PSK_${100000 + payN}` : null, verified: status === "successful" ? verified : false, createdAt: d(created), updatedAt: d(created) };
}
const payments = [
  mkPay("order", orders[0].id, "cu-abena", "Abena Mensah", orders[0].depositDue, "momo-mtn", "successful", "2026-11-06T10:05:00Z"),
  mkPay("order", orders[1].id, "cu-kwame", "Kwame Asante", orders[1].depositDue, "momo-telecel", "successful", "2026-11-09T15:35:00Z"),
  mkPay("order", orders[2].id, "cu-adwoa", "Adwoa Frimpong", orders[2].depositDue, "card", "successful", "2026-11-14T09:25:00Z"),
  mkPay("order", orders[3].id, "cu-ama", "Ama Serwaa", orders[3].depositDue, "momo-mtn", "pending", "2026-11-20T12:05:00Z"),
  mkPay("order", orders[4].id, "cu-yaw", "Yaw Boateng", orders[4].depositDue, "momo-airteltigo", "successful", "2026-11-22T08:50:00Z"),
  mkPay("order", orders[5].id, "cu-chidi", "Chidi Okafor", orders[5].depositDue, "card", "successful", "2026-11-26T17:15:00Z"),
  mkPay("order", orders[6].id, "cu-efua", "Efua Owusu", orders[6].depositDue, "momo-mtn", "failed", "2026-11-28T11:05:00Z"),
  mkPay("order", orders[7].id, "cu-sarah", "Sarah Johnson", orders[7].depositDue, "card", "successful", "2026-12-01T14:30:00Z"),
  mkPay("order", orders[8].id, "cu-abena", "Abena Mensah", orders[8].depositDue, "momo-mtn", "successful", "2026-12-03T10:10:00Z"),
  mkPay("order", orders[9].id, "cu-kofi", "Kofi Mensah", orders[9].depositDue, "momo-telecel", "pending", "2026-12-06T09:45:00Z"),
  mkPay("order", orders[10].id, "cu-kwame", "Kwame Asante", orders[10].depositDue, "momo-mtn", "successful", "2026-12-07T13:20:00Z"),
  mkPay("order", orders[11].id, "cu-ama", "Ama Serwaa", orders[11].depositDue, "card", "failed", "2026-12-08T16:05:00Z"),
  mkPay("customization", null, "cu-abena", "Abena Mensah", 500, "momo-mtn", "successful", "2026-12-04T11:00:00Z", true, { customizationId: "cu-custom-abena" }),
  mkPay("additional-customization", null, "cu-kwame", "Kwame Asante", 500, "momo-mtn", "successful", "2026-12-05T15:00:00Z", true, { additionalRequestId: "ar-kwame-1" }),
];

// --- availability: next 14 days x 3 slots ---
const availability = [];
{
  const today = new Date();
  for (let day = 0; day < 14; day++) {
    const dt = new Date(today);
    dt.setDate(today.getDate() + day);
    const ymd = dt.toISOString().slice(0, 10);
    for (const t of ["10:00", "13:00", "16:00"]) {
      availability.push({ id: id("sl"), date: ymd, time: t, available: !(day === 1 && t === "10:00") && !(day === 3 && t === "13:00") });
    }
  }
}
const slotFor = (dayOffset, time) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + dayOffset);
  const ymd = dt.toISOString().slice(0, 10);
  return availability.find((s) => s.date === ymd && s.time === time);
};

// --- bookings (6, all 5 statuses) ---
const bookings = [
  { id: id("bk"), ref: "BK-2026-000001", customerId: "cu-abena", customerName: "Abena Mensah", customerEmail: "abena@demo.local", customerPhone: "+233 24 111 2222", date: slotFor(2, "10:00").date, time: "10:00", requirements: "Engagement kente — gold dominant, Diamond motif, for a January wedding.", designId: "sika-futuro", status: "pending-confirmation", internalNotes: "", createdAt: d("2026-12-07T09:00:00Z"), updatedAt: d("2026-12-07T09:00:00Z") },
  { id: id("bk"), ref: "BK-2026-000002", customerId: "cu-kwame", customerName: "Kwame Asante", customerEmail: "kwame@demo.local", customerPhone: "+233 20 333 4444", date: slotFor(1, "13:00").date, time: "13:00", requirements: "Consultation on a second custom cloth after the first was submitted.", designId: "adwinasa", status: "confirmed", internalNotes: "Customer has used his entitlement; discuss additional request.", createdAt: d("2026-12-05T14:00:00Z"), updatedAt: d("2026-12-06T10:00:00Z") },
  { id: id("bk"), ref: "BK-2026-000003", customerId: "cu-ama", customerName: "Ama Serwaa", customerEmail: "ama@demo.local", customerPhone: "+233 55 666 7777", date: slotFor(4, "16:00").date, time: "16:00", requirements: "Slit & Kaba colours for a December wedding.", designId: "emaa-da", status: "rescheduled", internalNotes: "Moved from 11 Dec 10:00 at customer request.", createdAt: d("2026-12-03T11:30:00Z"), updatedAt: d("2026-12-06T09:20:00Z") },
  { id: id("bk"), ref: "BK-2026-000004", customerId: "cu-yaw", customerName: "Yaw Boateng", customerEmail: "yaw@demo.local", customerPhone: "+233 27 888 9999", date: "2026-11-30", time: "10:00", requirements: "Graduation stole colours for University of Ghana ceremony.", designId: null, status: "completed", internalNotes: "Colours agreed: gold + black.", createdAt: d("2026-11-27T08:00:00Z"), updatedAt: d("2026-11-30T11:00:00Z") },
  { id: id("bk"), ref: "BK-2026-000005", customerId: "cu-efua", customerName: "Efua Owusu", customerEmail: "efua@demo.local", customerPhone: "+233 24 555 1212", date: "2026-12-02", time: "13:00", requirements: "Baby christening cloth — date woven in.", designId: null, status: "cancelled", internalNotes: "Customer cancelled; order also cancelled.", createdAt: d("2026-11-29T15:00:00Z"), updatedAt: d("2026-12-01T09:00:00Z") },
  { id: id("bk"), ref: "BK-2026-000006", customerId: "cu-kofi", customerName: "Kofi Mensah", customerEmail: "kofi@demo.local", customerPhone: "+233 50 777 3434", date: slotFor(5, "10:00").date, time: "10:00", requirements: "First custom kente — wants to see the studio before deciding.", designId: "fathia-fata-nkrumah", status: "pending-confirmation", internalNotes: "", createdAt: d("2026-12-08T12:00:00Z"), updatedAt: d("2026-12-08T12:00:00Z") },
];

// --- entitlements (all 7 statuses) ---
function ent(idEn, customerId, status, pathway, paymentId, bookingId, history) {
  return { id: idEn, customerId, status, pathway, paymentId, bookingId, history, createdAt: d("2026-12-01T09:00:00Z"), updatedAt: d("2026-12-08T09:00:00Z") };
}
const entitlements = [
  ent("EN-0001", "cu-abena", "available", "self-service", payments[12].id, null, [
    { at: d("2026-12-04T11:00:00Z"), from: null, to: "not-activated", note: "Created on registration" },
    { at: d("2026-12-04T11:05:00Z"), from: "not-activated", to: "available", note: "Customization payment verified (PAY-2026-000013)" },
  ]),
  ent("EN-0002", "cu-kwame", "used", "self-service", null, null, [
    { at: d("2026-11-10T09:00:00Z"), from: null, to: "not-activated", note: "Created on registration" },
    { at: d("2026-11-12T10:00:00Z"), from: "not-activated", to: "available", note: "Activated after consultation" },
    { at: d("2026-11-15T14:00:00Z"), from: "available", to: "in-progress", note: "Customization session opened" },
    { at: d("2026-11-18T16:30:00Z"), from: "in-progress", to: "submitted", note: "Final design submitted (CU-2026-000002)" },
    { at: d("2026-11-18T16:30:00Z"), from: "submitted", to: "used", note: "Entitlement consumed on submission" },
  ]),
  ent("EN-0003", "cu-ama", "in-progress", "self-service", null, null, [
    { at: d("2026-12-02T09:00:00Z"), from: null, to: "not-activated", note: "Created on registration" },
    { at: d("2026-12-03T10:00:00Z"), from: "not-activated", to: "available", note: "Activated after payment" },
    { at: d("2026-12-06T11:00:00Z"), from: "available", to: "in-progress", note: "Customization session opened" },
  ]),
  ent("EN-0004", "cu-yaw", "submitted", "consultation-assisted", null, bookings[3].id, [
    { at: d("2026-11-20T09:00:00Z"), from: null, to: "not-activated", note: "Created on registration" },
    { at: d("2026-11-30T11:00:00Z"), from: "not-activated", to: "available", note: "Activated after consultation BK-2026-000004" },
    { at: d("2026-12-01T10:00:00Z"), from: "available", to: "in-progress", note: "Customization session opened" },
    { at: d("2026-12-04T15:00:00Z"), from: "in-progress", to: "submitted", note: "Final design submitted (CU-2026-000004)" },
  ]),
  ent("EN-0005", "cu-efua", "revoked", "self-service", null, null, [
    { at: d("2026-11-22T09:00:00Z"), from: null, to: "not-activated", note: "Created on registration" },
    { at: d("2026-11-24T10:00:00Z"), from: "not-activated", to: "available", note: "Activated after payment" },
    { at: d("2026-12-01T09:30:00Z"), from: "available", to: "revoked", note: "Revoked by administrator — duplicate account" },
  ]),
  ent("EN-0006", "cu-kofi", "not-activated", "self-service", null, bookings[5].id, [
    { at: d("2026-12-08T12:00:00Z"), from: null, to: "not-activated", note: "Created on registration — awaiting consultation + payment" },
  ]),
  ent("EN-0007", "cu-adwoa", "expired", "self-service", null, null, [
    { at: d("2026-09-01T09:00:00Z"), from: null, to: "not-activated", note: "Created on registration" },
    { at: d("2026-09-02T10:00:00Z"), from: "not-activated", to: "available", note: "Activated after payment" },
    { at: d("2026-12-01T00:00:00Z"), from: "available", to: "expired", note: "Expired after 90 days under the old policy (expiry is now off by default)" },
  ]),
];

// --- customizations (5) ---
const customizations = [
  { id: "cu-custom-abena", ref: "CU-2026-000001", customerId: "cu-abena", entitlementId: "EN-0001", patternId: "adwinasa", patternName: "Adwinasa", colours: { warp: "#C9A227", weft: "#8C1D18", motif: "#1E5B3C" }, combinations: [{ id: "cb-1", name: "Gold & Red", colours: { warp: "#C9A227", weft: "#8C1D18", motif: "#1E5B3C" } }, { id: "cb-2", name: "Sunset", colours: { warp: "#E07840", weft: "#F2C14E", motif: "#8C1D18" } }], activeCombinationId: "cb-1", status: "draft", adminNote: "", createdAt: d("2026-12-04T11:10:00Z"), updatedAt: d("2026-12-06T09:00:00Z") },
  { id: "cu-custom-kwame", ref: "CU-2026-000002", customerId: "cu-kwame", entitlementId: "EN-0002", patternId: "sika-futuro", patternName: "Sika Futuro", colours: { warp: "#C9A227", weft: "#141210", motif: "#8C1D18" }, combinations: [{ id: "cb-3", name: "Royal Gold", colours: { warp: "#C9A227", weft: "#141210", motif: "#8C1D18" } }], activeCombinationId: "cb-3", status: "submitted", adminNote: "Approved for weaving — mockup sent 20 Nov.", createdAt: d("2026-11-15T14:00:00Z"), updatedAt: d("2026-11-18T16:30:00Z") },
  { id: "cu-custom-ama", ref: "CU-2026-000003", customerId: "cu-ama", entitlementId: "EN-0003", patternId: "emaa-da", patternName: "Emaa Da", colours: { warp: "#F2C14E", weft: "#6B1D5A", motif: "#C9A227" }, combinations: [{ id: "cb-4", name: "Festival", colours: { warp: "#F2C14E", weft: "#6B1D5A", motif: "#C9A227" } }], activeCombinationId: "cb-4", status: "in-progress", adminNote: "", createdAt: d("2026-12-06T11:00:00Z"), updatedAt: d("2026-12-08T10:00:00Z") },
  { id: "cu-custom-yaw", ref: "CU-2026-000004", customerId: "cu-yaw", entitlementId: "EN-0004", patternId: "fathia-fata-nkrumah", patternName: "Fathia Fata Nkrumah", colours: { warp: "#C9A227", weft: "#1E5B3C", motif: "#141210" }, combinations: [{ id: "cb-5", name: "Wedding Gold", colours: { warp: "#C9A227", weft: "#1E5B3C", motif: "#141210" } }], activeCombinationId: "cb-5", status: "submitted", adminNote: "Awaiting customer written approval of mockup.", createdAt: d("2026-12-01T10:00:00Z"), updatedAt: d("2026-12-04T15:00:00Z") },
  { id: "cu-custom-efua", ref: "CU-2026-000005", customerId: "cu-efua", entitlementId: "EN-0005", patternId: "obaakofo-mmu-man", patternName: "Obaakofo Mmu Man", colours: { warp: "#1F4E79", weft: "#3D8A63", motif: "#F5E6C8" }, combinations: [], activeCombinationId: null, status: "rejected", adminNote: "Rejected — pattern not available in requested colours.", createdAt: d("2026-11-26T09:00:00Z"), updatedAt: d("2026-12-01T09:35:00Z") },
];

// --- additional requests (7, all statuses incl. completed) ---
const additionalRequests = [
  { id: "ar-kwame-1", customerId: "cu-kwame", customizationId: "cu-custom-kwame", description: "Second cloth in the same Sika Futuro pattern but in the Sunset palette for my sister's wedding.", status: "activated", adminComment: "Approved — new entitlement granted after payment.", paymentRequired: true, paymentAmount: 500, paymentId: payments[13].id, newEntitlementId: "EN-0008", createdAt: d("2026-12-02T10:00:00Z"), updatedAt: d("2026-12-05T15:00:00Z") },
  { id: id("ar"), customerId: "cu-yaw", customizationId: "cu-custom-yaw", description: "Same design but in the Royal palette for the graduation dinner.", status: "pending-review", adminComment: "", paymentRequired: false, paymentAmount: 0, paymentId: null, newEntitlementId: null, createdAt: d("2026-12-06T09:00:00Z"), updatedAt: d("2026-12-06T09:00:00Z") },
  { id: id("ar"), customerId: "cu-ama", customizationId: "cu-custom-ama", description: "Change the motif colour to gold before submission.", status: "approved", adminComment: "Approved — no extra fee, change is within the current session.", paymentRequired: false, paymentAmount: 0, paymentId: null, newEntitlementId: null, createdAt: d("2026-12-05T12:00:00Z"), updatedAt: d("2026-12-07T10:00:00Z") },
  { id: id("ar"), customerId: "cu-efua", customizationId: "cu-custom-efua", description: "Reopen the Obaakofo pattern in different colours.", status: "rejected", adminComment: "Rejected — the requested colour combination is not offered for this pattern.", paymentRequired: false, paymentAmount: 0, paymentId: null, newEntitlementId: null, createdAt: d("2026-12-03T08:00:00Z"), updatedAt: d("2026-12-04T09:00:00Z") },
  { id: id("ar"), customerId: "cu-abena", customizationId: "cu-custom-abena", description: "A second Adwinasa cloth for my mother, same colours.", status: "awaiting-payment", adminComment: "Approved — GH₵500 additional customization fee applies.", paymentRequired: true, paymentAmount: 500, paymentId: null, newEntitlementId: null, createdAt: d("2026-12-07T14:00:00Z"), updatedAt: d("2026-12-07T14:00:00Z") },
  { id: id("ar"), customerId: "cu-kofi", customizationId: null, description: "A custom stole before my first entitlement is even used.", status: "payment-confirmed", adminComment: "Approved — payment confirmed, entitlement activation pending.", paymentRequired: true, paymentAmount: 500, paymentId: null, newEntitlementId: null, createdAt: d("2026-12-08T10:00:00Z"), updatedAt: d("2026-12-08T11:00:00Z") },
  { id: id("ar"), customerId: "cu-adwoa", customizationId: null, description: "New custom cloth after the old entitlement expired.", status: "completed", adminComment: "Completed — new entitlement granted and design submitted.", paymentRequired: true, paymentAmount: 500, paymentId: null, newEntitlementId: "EN-0009", createdAt: d("2026-12-02T09:00:00Z"), updatedAt: d("2026-12-06T16:00:00Z") },
];
// extra entitlements granted by the additional-request flow
entitlements.push(
  ent("EN-0008", "cu-kwame", "available", "additional", payments[13].id, null, [
    { at: d("2026-12-05T15:00:00Z"), from: null, to: "available", note: "Granted by admin after additional-request approval + payment (ar-kwame-1)" },
  ]),
  ent("EN-0009", "cu-adwoa", "used", "additional", null, null, [
    { at: d("2026-12-03T09:00:00Z"), from: null, to: "available", note: "Granted by admin after additional-request approval" },
    { at: d("2026-12-06T16:00:00Z"), from: "available", to: "used", note: "Entitlement consumed on submission" },
  ]),
);

// --- notifications ---
const notifications = [
  { id: id("nt"), target: "admin", customerId: null, type: "order", title: "New order KK-2026-000012", body: "Ama Serwaa placed a new order (GH₵900).", read: false, createdAt: d("2026-12-08T16:00:00Z") },
  { id: id("nt"), target: "admin", customerId: null, type: "booking", title: "New consultation booking", body: "Kofi Mensah booked a consultation (BK-2026-000006).", read: false, createdAt: d("2026-12-08T12:00:00Z") },
  { id: id("nt"), target: "admin", customerId: null, type: "customization", title: "New customization submitted", body: "Yaw Boateng submitted a Fathia Fata Nkrumah design.", read: false, createdAt: d("2026-12-04T15:00:00Z") },
  { id: id("nt"), target: "admin", customerId: null, type: "payment-failed", title: "Payment failed", body: "Ama Serwaa's payment for KK-2026-000012 failed.", read: true, createdAt: d("2026-12-08T16:05:00Z") },
  { id: id("nt"), target: "admin", customerId: null, type: "additional-request", title: "New additional customization request", body: "Yaw Boateng requested an additional customization.", read: true, createdAt: d("2026-12-06T09:00:00Z") },
  { id: id("nt"), target: "customer", customerId: "cu-abena", type: "order", title: "Order confirmed — KK-2026-000001", body: "Your engagement set is now being woven.", read: true, createdAt: d("2026-11-06T10:05:00Z") },
  { id: id("nt"), target: "customer", customerId: "cu-abena", type: "entitlement", title: "Customization access activated", body: "Your one-time customization is now available.", read: false, createdAt: d("2026-12-04T11:05:00Z") },
  { id: id("nt"), target: "customer", customerId: "cu-kwame", type: "additional-request", title: "Additional request approved", body: "Your additional customization was approved. A new entitlement is now available.", read: false, createdAt: d("2026-12-05T15:00:00Z") },
  { id: id("nt"), target: "customer", customerId: "cu-yaw", type: "customization", title: "Design submitted", body: "Your Fathia Fata Nkrumah design was submitted for production.", read: true, createdAt: d("2026-12-04T15:00:00Z") },
  { id: id("nt"), target: "customer", customerId: "cu-ama", type: "consultation", title: "Consultation rescheduled", body: "Your consultation moved to a new time. Check your bookings.", read: true, createdAt: d("2026-12-06T09:20:00Z") },
  { id: id("nt"), target: "customer", customerId: "cu-efua", type: "additional-request", title: "Additional request rejected", body: "Your request was reviewed and not approved. See the reason in your dashboard.", read: true, createdAt: d("2026-12-04T09:00:00Z") },
  { id: id("nt"), target: "customer", customerId: "cu-kofi", type: "booking", title: "Consultation booked", body: "Your consultation is booked (BK-2026-000006). We will confirm shortly.", read: false, createdAt: d("2026-12-08T12:00:00Z") },
];

// --- audit log ---
const auditLog = [
  { id: id("au"), actorId: "ad-super", actorName: "Abena Kwadat", actorRole: "super-admin", action: "product.update", details: "Updated price of Royal Kente Cloth to GH₵3,200", createdAt: d("2026-12-07T10:00:00Z") },
  { id: id("au"), actorId: "ad-custom", actorName: "Kofi Owusu", actorRole: "customization-manager", action: "entitlement.revoke", details: "Revoked entitlement EN-0005 (Efua Owusu) — duplicate account", createdAt: d("2026-12-01T09:30:00Z") },
  { id: id("au"), actorId: "ad-custom", actorName: "Kofi Owusu", actorRole: "customization-manager", action: "additional-request.approve", details: "Approved additional request ar-kwame-1; granted entitlement EN-0008", createdAt: d("2026-12-05T15:00:00Z") },
  { id: id("au"), actorId: "ad-consult", actorName: "Akosua Frimpong", actorRole: "consultation-manager", action: "booking.reschedule", details: "Rescheduled booking BK-2026-000003 at customer request", createdAt: d("2026-12-06T09:20:00Z") },
  { id: id("au"), actorId: "ad-orders", actorName: "Yaw Mensah", actorRole: "order-manager", action: "order.status", details: "Order KK-2026-000008 marked Shipped", createdAt: d("2026-12-05T09:00:00Z") },
  { id: id("au"), actorId: "ad-super", actorName: "Abena Kwadat", actorRole: "super-admin", action: "settings.update", details: "Updated consultation availability defaults", createdAt: d("2026-12-06T11:00:00Z") },
  { id: id("au"), actorId: "ad-content", actorName: "Efua Asante", actorRole: "product-manager", action: "product.create", details: "Added product Ready-to-Ship Classic Cloth", createdAt: d("2026-12-02T13:00:00Z") },
  { id: id("au"), actorId: "ad-super", actorName: "Abena Kwadat", actorRole: "super-admin", action: "payment.verify", details: "Verified payment PAY-2026-000013 (customization, GH₵500)", createdAt: d("2026-12-04T11:05:00Z") },
];

// --- design assets (originals are demo SVG stand-ins in data/protected) ---
const designAssets = patterns.map((p, i) => ({
  id: id("da"),
  name: `${p.name} — original artwork`,
  patternId: p.id,
  kind: "original",
  path: `data/protected/original-${p.id}.svg`,
  watermarked: false,
  createdAt: d("2026-11-01T08:00:00Z"),
})).concat([
  { id: id("da"), name: "Adwinasa — preview", patternId: "adwinasa", kind: "preview", path: "/images/product-classic.jpg", watermarked: true, createdAt: d("2026-11-01T08:00:00Z") },
  { id: id("da"), name: "Sika Futuro — preview", patternId: "sika-futuro", kind: "preview", path: "/images/product-royal-gold.jpg", watermarked: true, createdAt: d("2026-11-01T08:00:00Z") },
]);

// protected originals (demo SVG stand-ins — real artwork comes from Eric)
for (const p of patterns) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900"><rect width="600" height="900" fill="#FAF6EF"/><text x="300" y="440" font-family="serif" font-size="28" text-anchor="middle" fill="#141210">${p.name}</text><text x="300" y="480" font-family="sans-serif" font-size="16" text-anchor="middle" fill="#5C554A">Original artwork — DEMO stand-in</text><text x="300" y="510" font-family="sans-serif" font-size="14" text-anchor="middle" fill="#8C1D18">Real artwork file comes from Eric</text></svg>`;
  fs.writeFileSync(path.join(DATA, "protected", `original-${p.id}.svg`), svg);
}

const settings = {
  business: {
    name: "Kwadat Kente Gallery Ltd.",
    email: "kwadat.kente@gmail.com",
    phone: "+233 594064096",
    hotline: "030 295 3627",
    studio: "54 Cactus Street, Teshie Nungua Estates, Accra, Ghana",
    postal: "P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana",
    gps: "GZ 027-4626",
    hours: "Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed",
    instagram: "@kwadatkente_",
    whatsapp: "233594064096",
  },
  payments: { provider: "paystack", publicKey: "pk_test_XXXXXXXXXXXXXXXX", mode: "demo" },
  customization: {
    guestCustomization: "purchase-only",
    selfServicePaymentPoint: "before-activation",
    draftSavingConsumesEntitlement: false,
    consultationFee: 0,
    customizationFee: 500,
    entitlementExpiryDays: null,
    additionalCustomizationFee: null,
    consultationRequired: "optional",
    freePreviews: true,
  },
  notifications: { channels: ["email"], whatsappConfigured: false },
  content: {
    heroHeadline: "Authentic Ghanaian kente, woven by hand, made for your biggest days.",
    heroSub: "Engagement & wedding fabric · Graduation stoles & sashes · Worldwide shipping",
    storyParagraph: "Kwadat Kente Gallery has woven authentic Ghanaian kente in Accra since 1995. Every cloth starts as narrow strips on the wooden treadle loom, woven by hand and joined into a full cloth — the way kente has been made for generations.",
  },
  designProtection: { watermarkEnabled: true, watermarkText: "KWADAT KENTE", rightClickDisabled: true },
};

const db = {
  products, categories, collections, patterns, palettes, customers, admins,
  orders, payments, bookings, availability, entitlements, customizations,
  additionalRequests, notifications, auditLog, sessions: [], designAssets,
  settings, enquiries: [],
  counters: { order: 12, payment: 14, booking: 6, customization: 5, additional: 7, entitlement: 9 },
};

fs.writeFileSync(path.join(DATA, "db.json"), JSON.stringify(db, null, 2));
console.log("Seeded data/db.json");
console.log(`products=${products.length} customers=${customers.length} orders=${orders.length} payments=${payments.length} bookings=${bookings.length} entitlements=${entitlements.length} customizations=${customizations.length} additional=${additionalRequests.length} notifications=${notifications.length} audit=${auditLog.length} slots=${availability.length}`);
