import "server-only";
import { NextResponse } from "next/server";
import {
  canAccess,
  canManage,
  getCurrentAdmin,
  getCurrentCustomer,
  type AdminModule,
} from "./auth";
import type { Admin, Customer } from "./types";

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function err(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function readBody<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    return {} as T;
  }
}

/** Returns the signed-in customer or a 401 Response. */
export async function requireCustomer(): Promise<Customer | NextResponse> {
  const c = await getCurrentCustomer();
  if (!c) return err("Sign in required", 401);
  return c;
}

/** Returns the signed-in admin or a 401 Response. */
export async function requireAdmin(): Promise<Admin | NextResponse> {
  const a = await getCurrentAdmin();
  if (!a) return err("Admin sign in required", 401);
  return a;
}

/** Admin + module access (view). Returns admin or an error Response. */
export async function requireAdminModule(
  module: AdminModule,
): Promise<Admin | NextResponse> {
  const a = await requireAdmin();
  if (a instanceof NextResponse) return a;
  if (!canAccess(a.role, module)) return err("No access to this module", 403);
  return a;
}

/** Admin + module manage permission. Returns admin or an error Response. */
export async function requireAdminManage(
  module: AdminModule,
): Promise<Admin | NextResponse> {
  const a = await requireAdmin();
  if (a instanceof NextResponse) return a;
  if (!canManage(a.role, module)) return err("This role cannot change this module", 403);
  return a;
}

export function isResponse(v: unknown): v is NextResponse {
  return v instanceof NextResponse;
}

/** Delivery charges — PLACEHOLDER amounts until Eric confirms (see README). */
export const SHIPPING_RATES: Record<string, number> = {
  Accra: 50,
  Kumasi: 80,
  "Elsewhere in Ghana": 120,
  "Outside Ghana": 350,
};

export const CUSTOMIZATION_ACCESS_NOTE =
  "Demo — payments are simulated. No real money moves.";
