import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { findById, mutate, readDb, uid, nowIso } from "./db";
import type { Admin, AdminRole, Customer, SessionRecord } from "./types";

const COOKIE_NAME = "kk_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// ---- Stateless (HMAC-signed) sessions ---------------------------------
// ADR-001 addendum (2026-12-09, round 3): sessions were stored only in the
// in-memory JSON store, which is PER serverless-function instance on Vercel.
// The login route creates the session in its own instance's memory, but the
// admin/customer API routes run in different instances that never see it —
// a burst of parallel API calls (the admin products page fires three at
// once) hit fresh instances and 401'd with "Admin sign in required" even
// though the user was signed in (12 of 20 parallel calls failed live).
// The session cookie is therefore HMAC-signed and self-contained: any
// instance can verify it from the cookie alone, with no shared store.
// The DB session row is still written (audit / sessions list) but is no
// longer the source of truth for auth. Demo-only secret fallback: set
// KK_SESSION_SECRET in production; the fallback below is fine for demo
// accounts with placeholder data, and must be replaced with a real secret
// (and a real database) before any production use.
const SESSION_SECRET =
  process.env.KK_SESSION_SECRET ?? "kwadat-demo-dev-secret-change-in-production";

function signSession(userId: string, userType: "customer" | "admin", expiresAtMs: number): string {
  const payload = `${userId}.${userType}.${expiresAtMs}`;
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifySignedSession(
  token: string | undefined,
): SessionRecord | undefined {
  if (!token) return undefined;
  const parts = token.split(".");
  if (parts.length !== 4) return undefined;
  const [userId, userType, expRaw, sig] = parts;
  if (userType !== "customer" && userType !== "admin") return undefined;
  const expiresAtMs = Number(expRaw);
  if (!Number.isFinite(expiresAtMs) || expiresAtMs < Date.now()) return undefined;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(`${userId}.${userType}.${expiresAtMs}`)
    .digest("hex");
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return undefined;
  return {
    id: `cookie-${userId}`,
    token,
    userId,
    userType,
    createdAt: new Date(expiresAtMs - SESSION_TTL_MS).toISOString(),
    expiresAt: new Date(expiresAtMs).toISOString(),
  };
}

// scrypt password hashing (node:crypto, no extra dependency).
// Stored format: scrypt:<salt hex>:<derived key hex>
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${key}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expected] = parts;
  const key = crypto.scryptSync(password, salt, 64).toString("hex");
  const a = Buffer.from(key, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function createSession(
  userId: string,
  userType: "customer" | "admin",
): Promise<string> {
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  // DB row is kept for the audit / sessions list; auth itself no longer
  // depends on it (see the stateless-session note above).
  await mutate((db) => {
    db.sessions.push({
      id: uid("se"),
      token: `db-${uid("se")}`,
      userId,
      userType,
      createdAt: nowIso(),
      expiresAt,
    });
  });
  // The cookie carries the signed token, so every serverless instance can
  // verify the session without a shared store.
  const token = signSession(userId, userType, Date.now() + SESSION_TTL_MS);
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return token;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (token) {
    // The cookie is a signed token, not the DB row token — remove that
    // user's DB rows (best effort; rows expire on their own anyway).
    const verified = verifySignedSession(token);
    await mutate((db) => {
      db.sessions = db.sessions.filter(
        (s) => s.token !== token && (!verified || s.userId !== verified.userId),
      );
    });
  }
  jar.delete(COOKIE_NAME);
}

export function getSessionFromToken(
  token: string | undefined,
): SessionRecord | undefined {
  if (!token) return undefined;
  // Stateless first: a signed cookie verifies on any instance, with no
  // shared store (the live fix for per-instance 401s).
  const signed = verifySignedSession(token);
  if (signed) return signed;
  // Legacy fallback: plain random tokens stored in the DB (local dev and
  // cookies issued before the signed format shipped).
  const db = readDb();
  const s = db.sessions.find((row) => row.token === token);
  if (!s) return undefined;
  if (new Date(s.expiresAt).getTime() < Date.now()) return undefined;
  return s;
}

export async function getCurrentSession(): Promise<SessionRecord | undefined> {
  const jar = await cookies();
  return getSessionFromToken(jar.get(COOKIE_NAME)?.value);
}

export async function getCurrentCustomer(): Promise<Customer | undefined> {
  const s = await getCurrentSession();
  if (!s || s.userType !== "customer") return undefined;
  return findById("customers", s.userId) as Customer | undefined;
}

export async function getCurrentAdmin(): Promise<Admin | undefined> {
  const s = await getCurrentSession();
  if (!s || s.userType !== "admin") return undefined;
  return findById("admins", s.userId) as Admin | undefined;
}

// ---- Role permissions (proposal default matrix, addendum B5) ----
// full = manage, view = read-only, none = no access.
export type Permission = "full" | "view" | "none";
export type AdminModule =
  | "overview"
  | "customers"
  | "products"
  | "consultations"
  | "customizations"
  | "orders"
  | "payments"
  | "design"
  | "reports"
  | "settings"
  | "audit"
  | "roles";

const MATRIX: Record<AdminRole, Record<AdminModule, Permission>> = {
  "super-admin": {
    overview: "full", customers: "full", products: "full", consultations: "full",
    customizations: "full", orders: "full", payments: "full", design: "full",
    reports: "full", settings: "full", audit: "full", roles: "full",
  },
  "product-manager": {
    overview: "view", customers: "none", products: "full", consultations: "none",
    customizations: "none", orders: "none", payments: "none", design: "view",
    reports: "view", settings: "none", audit: "none", roles: "none",
  },
  "order-manager": {
    overview: "view", customers: "view", products: "none", consultations: "none",
    customizations: "none", orders: "full", payments: "view", design: "none",
    reports: "view", settings: "none", audit: "none", roles: "none",
  },
  "consultation-manager": {
    overview: "view", customers: "view", products: "none", consultations: "full",
    customizations: "none", orders: "none", payments: "none", design: "none",
    reports: "view", settings: "none", audit: "none", roles: "none",
  },
  "customization-manager": {
    overview: "view", customers: "view", products: "view", consultations: "none",
    customizations: "full", orders: "none", payments: "view", design: "view",
    reports: "view", settings: "none", audit: "none", roles: "none",
  },
};

export function rolePermission(role: AdminRole, module: AdminModule): Permission {
  return MATRIX[role]?.[module] ?? "none";
}

export function canAccess(role: AdminRole, module: AdminModule): boolean {
  return rolePermission(role, module) !== "none";
}

export function canManage(role: AdminRole, module: AdminModule): boolean {
  return rolePermission(role, module) === "full";
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  "super-admin": "Super Administrator",
  "product-manager": "Product / Content Manager",
  "order-manager": "Order Manager",
  "consultation-manager": "Consultation Manager",
  "customization-manager": "Customization Manager",
};
