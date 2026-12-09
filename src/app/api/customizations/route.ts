import { NextResponse } from "next/server";
import { err, ok, readBody, requireCustomer, isResponse } from "@/lib/api-helpers";
import { findById } from "@/lib/db";
import { mutate, nextRef, nowIso, notify, readDb, uid } from "@/lib/db";

export async function GET() {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const db = readDb();
  const customizations = db.customizations
    .filter((c) => c.customerId === customer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const entitlement = db.entitlements
    .filter((e) => e.customerId === customer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  return ok({ customizations, entitlement });
}

// Open a customization session. SERVER-SIDE entitlement check: only an
// `available` or `in-progress` entitlement may open a session. A `used`,
// `revoked`, `expired` or `not-activated` entitlement gets 403 — the client
// never decides this.
export async function POST(req: Request) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { patternId } = await readBody<{ patternId?: string }>(req);
  if (!patternId) return err("Choose a fabric design first", 400);
  const pattern = findById("patterns", patternId);
  if (!pattern || !pattern.active) return err("Design not found", 404);
  const result = await mutate((db) => {
    const entitlement = db.entitlements
      .filter((e) => e.customerId === customer.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (!entitlement) throw new Error("No customization entitlement found for this account.");
    if (entitlement.status === "used") {
      const e = new Error("Your customization has been used. Request an additional customization from your dashboard.");
      (e as Error & { code?: string }).code = "entitlement-used";
      throw e;
    }
    if (entitlement.status === "revoked") throw new Error("Your customization access was revoked by an administrator.");
    if (entitlement.status === "expired") throw new Error("Your customization access has expired.");
    if (entitlement.status === "not-activated") {
      // No session exists yet, so create a DRAFT the fee payment can attach
      // to. Drafts never consume an entitlement: it stays not-activated until
      // the payment is verified server-side (POST /api/payments/simulate).
      // The 402 body carries the draft + fee so the client can pay at once.
      const existingDraft = db.customizations.find(
        (c) => c.entitlementId === entitlement.id && c.patternId === patternId && c.status === "draft",
      );
      if (existingDraft) {
        return { paymentRequired: true, customization: existingDraft, entitlement, fee: db.settings.customization.customizationFee };
      }
      const colours: Record<string, string> = {};
      for (const r of pattern.regions) colours[r.key] = r.defaultColour;
      const draft = {
        id: uid("cz"),
        ref: nextRef(db, "customization", "CU"),
        customerId: customer.id,
        entitlementId: entitlement.id,
        patternId: pattern.id,
        patternName: pattern.name,
        colours,
        combinations: [],
        activeCombinationId: null,
        status: "draft" as const,
        adminNote: "",
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      db.customizations.unshift(draft);
      return { paymentRequired: true, customization: draft, entitlement, fee: db.settings.customization.customizationFee };
    }
    // Reuse an open session for the same entitlement + pattern.
    const existing = db.customizations.find(
      (c) => c.entitlementId === entitlement.id && c.patternId === patternId && c.status !== "submitted",
    );
    if (existing) return { customization: existing, entitlement };
    const colours: Record<string, string> = {};
    for (const r of pattern.regions) colours[r.key] = r.defaultColour;
    const customization = {
      id: uid("cz"),
      ref: nextRef(db, "customization", "CU"),
      customerId: customer.id,
      entitlementId: entitlement.id,
      patternId: pattern.id,
      patternName: pattern.name,
      colours,
      combinations: [],
      activeCombinationId: null,
      status: "in-progress" as const,
      adminNote: "",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    db.customizations.unshift(customization);
    if (entitlement.status === "available") {
      entitlement.history.push({ at: nowIso(), from: "available", to: "in-progress", note: `Customization session opened (${customization.ref})` });
      entitlement.status = "in-progress";
      entitlement.updatedAt = nowIso();
    }
    return { customization, entitlement };
  }).catch((e: Error & { code?: string }) => err(e.message, e.code === "payment-required" ? 402 : 403));
  if (result instanceof Response) return result;
  if ((result as { paymentRequired?: boolean }).paymentRequired) {
    const r = result as { customization: unknown; entitlement: unknown; fee: number };
    return NextResponse.json(
      {
        error: "Complete the customization payment first to activate your access.",
        paymentRequired: true,
        customization: r.customization,
        entitlement: r.entitlement,
        fee: r.fee,
      },
      { status: 402 },
    );
  }
  return ok(result, 201);
}
