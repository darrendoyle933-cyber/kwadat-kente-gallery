// Kwadat Kente Gallery — domain types (single source of truth for the demo store)
export type ID = string;

export type ProductCategory =
  | "Kente Cloth"
  | "Engagement & Wedding"
  | "Graduation"
  | "Accessories"
  | "Female Cloth"
  | "Ceremony"
  | "Royal Regalia"
  | "Ready-to-Ship";

export interface Product {
  id: ID;
  name: string;
  category: ProductCategory;
  collection: string;
  price: number; // GH₵, PLACEHOLDER until Eric confirms the official price list
  unit: string;
  stock: number;
  active: boolean;
  featured: boolean;
  image: string; // /images/<file> (Pexels stand-in until Eric sends real photos)
  shortLine: string;
  description: string;
  timeline: string;
  colourways: string[];
  patterns: string[];
  lengths: string[];
}

export interface Category {
  id: ID;
  name: string;
  slug: string;
}

export interface Collection {
  id: ID;
  name: string;
  slug: string;
  description: string;
}

export interface PatternRegion {
  key: string;
  label: string;
  /** SVG path/shapes are rendered by the studio from this region id */
  defaultColour: string;
}

export interface Pattern {
  id: ID;
  name: string;
  category: string;
  description: string;
  regions: PatternRegion[];
  /** preview SVG template id rendered by the studio (labels the preview) */
  preview: string;
  active: boolean;
}

export interface Palette {
  id: ID;
  name: string;
  colours: string[]; // hex values
  adminConfigured: boolean;
}

export type CustomerStatus = "active" | "suspended" | "restricted";

export interface Customer {
  id: ID;
  name: string;
  email: string;
  phone: string;
  passwordHash: string | null; // null for guest records
  guest: boolean;
  status: CustomerStatus;
  address?: string;
  createdAt: string;
}

export type AdminRole =
  | "super-admin"
  | "product-manager"
  | "order-manager"
  | "consultation-manager"
  | "customization-manager";

export interface Admin {
  id: ID;
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
}

export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";
export type ProductionStage = "Received" | "Weaving" | "Ready" | "Shipped" | "Delivered";

export interface OrderItem {
  productId: string;
  name: string;
  colourway: string;
  pattern: string;
  length: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: ID;
  ref: string; // KK-YYYY-XXXXXX
  customerId: string | null; // null for guest
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryArea: "Accra" | "Kumasi" | "Elsewhere in Ghana" | "Outside Ghana";
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  depositDue: number; // 70% of total
  depositPaid: number;
  balanceDue: number; // 30% + shipping
  status: OrderStatus;
  productionStage: ProductionStage;
  paymentMethod: "momo-mtn" | "momo-telecel" | "momo-airteltigo" | "card";
  termsAccepted: boolean;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentStatus = "successful" | "failed" | "pending";
export type PaymentPurpose = "order" | "customization" | "additional-customization";

export interface Payment {
  id: ID;
  ref: string; // PAY-YYYY-XXXXXX
  purpose: PaymentPurpose;
  orderId: string | null;
  customizationId: string | null;
  additionalRequestId: string | null;
  customerId: string | null;
  customerName: string;
  amount: number;
  method: "momo-mtn" | "momo-telecel" | "momo-airteltigo" | "card";
  status: PaymentStatus;
  providerRef: string | null; // Paystack reference (simulated in demo)
  verified: boolean; // server-side verification only; redirect is NEVER proof
  createdAt: string;
  updatedAt: string;
}

export type BookingStatus =
  | "pending-confirmation"
  | "confirmed"
  | "rescheduled"
  | "completed"
  | "cancelled";

export interface AvailabilitySlot {
  id: ID;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  available: boolean;
}

export interface Booking {
  id: ID;
  ref: string; // BK-YYYY-XXXXXX
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  time: string;
  requirements: string;
  designId: string | null;
  status: BookingStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export type EntitlementStatus =
  | "not-activated"
  | "available"
  | "in-progress"
  | "submitted"
  | "used"
  | "expired"
  | "revoked";

export interface Entitlement {
  id: ID; // EN-XXXX
  customerId: string;
  status: EntitlementStatus;
  pathway: "self-service" | "consultation-assisted" | "additional";
  paymentId: string | null;
  bookingId: string | null;
  history: { at: string; from: string | null; to: EntitlementStatus; note: string }[];
  createdAt: string;
  updatedAt: string;
}

export type CustomizationStatus = "draft" | "in-progress" | "submitted" | "approved" | "rejected";

export interface ColourCombination {
  id: ID;
  name: string;
  colours: Record<string, string>; // region key -> hex
}

export interface Customization {
  id: ID;
  ref: string; // CU-YYYY-XXXXXX
  customerId: string;
  entitlementId: string;
  patternId: string;
  patternName: string;
  colours: Record<string, string>; // region key -> hex (current)
  combinations: ColourCombination[];
  activeCombinationId: string | null;
  status: CustomizationStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export type AdditionalRequestStatus =
  | "pending-review"
  | "approved"
  | "rejected"
  | "awaiting-payment"
  | "payment-confirmed"
  | "activated"
  | "completed";

export interface AdditionalRequest {
  id: ID;
  customerId: string;
  customizationId: string | null; // previous submitted design, if any
  description: string;
  status: AdditionalRequestStatus;
  adminComment: string;
  paymentRequired: boolean;
  paymentAmount: number;
  paymentId: string | null;
  newEntitlementId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: ID;
  target: "customer" | "admin";
  customerId: string | null;
  type: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface AuditEntry {
  id: ID;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface SessionRecord {
  id: ID;
  token: string;
  userId: string;
  userType: "customer" | "admin";
  createdAt: string;
  expiresAt: string;
}

export interface DesignAsset {
  id: ID;
  name: string;
  patternId: string | null;
  kind: "original" | "preview";
  path: string; // under data/protected for originals; /images for previews
  watermarked: boolean;
  createdAt: string;
}

export interface Settings {
  business: {
    name: string;
    email: string;
    phone: string;
    hotline: string;
    studio: string;
    postal: string;
    gps: string;
    hours: string;
    instagram: string;
    whatsapp: string;
  };
  payments: {
    provider: "paystack" | "hubtel";
    publicKey: string; // pk_test_XXXXXXXXXXXXXXXX in demo
    mode: "demo" | "live";
  };
  customization: {
    guestCustomization: "purchase-only";
    selfServicePaymentPoint: "before-activation" | "after-submission";
    draftSavingConsumesEntitlement: boolean;
    consultationFee: number;
    /** Demo access fee for a self-service customization (GH₵). 0 = free. */
    customizationFee: number;
    entitlementExpiryDays: number | null;
    additionalCustomizationFee: number | null;
    consultationRequired: "optional" | "per-customization";
    freePreviews: boolean;
  };
  notifications: {
    channels: ("email" | "whatsapp")[];
    whatsappConfigured: boolean;
  };
  content: {
    heroHeadline: string;
    heroSub: string;
    storyParagraph: string;
  };
  designProtection: {
    watermarkEnabled: boolean;
    watermarkText: string;
    rightClickDisabled: boolean;
  };
}

export interface DbShape {
  products: Product[];
  categories: Category[];
  collections: Collection[];
  patterns: Pattern[];
  palettes: Palette[];
  customers: Customer[];
  admins: Admin[];
  orders: Order[];
  payments: Payment[];
  bookings: Booking[];
  availability: AvailabilitySlot[];
  entitlements: Entitlement[];
  customizations: Customization[];
  additionalRequests: AdditionalRequest[];
  notifications: NotificationItem[];
  auditLog: AuditEntry[];
  sessions: SessionRecord[];
  designAssets: DesignAsset[];
  settings: Settings;
  enquiries: { id: string; name: string; contact: string; subject: string; message: string; createdAt: string }[];
  counters: Record<string, number>;
}

export type CollectionName = keyof Omit<DbShape, "settings" | "counters">;
