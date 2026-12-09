import { err, ok, readBody, requireCustomer, isResponse } from "@/lib/api-helpers";
import { getCurrentAdmin } from "@/lib/auth";
import { mutate, readDb } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const db = readDb();
  const customization = db.customizations.find((c) => c.id === id);
  if (!customization) return err("Customization not found", 404);
  const admin = await getCurrentAdmin();
  const customer = await requireCustomer();
  if (isResponse(customer) && !admin) return customer;
  if (!admin && !isResponse(customer) && customer.id !== customization.customerId) {
    return err("Not your customization", 403);
  }
  return ok({ customization });
}

// Save a draft — NEVER consumes the entitlement (proposal §13, §31).
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const customer = await requireCustomer();
  if (isResponse(customer)) return customer;
  const { id } = await ctx.params;
  const body = await readBody<{
    colours?: Record<string, string>;
    combinations?: { id: string; name: string; colours: Record<string, string> }[];
    activeCombinationId?: string | null;
  }>(req);
  const result = await mutate((db) => {
    const c = db.customizations.find((x) => x.id === id && x.customerId === customer.id);
    if (!c) throw new Error("Customization not found");
    if (c.status === "submitted") throw new Error("This design has already been submitted — it cannot be edited.");
    if (body.colours) c.colours = { ...c.colours, ...body.colours };
    if (body.combinations) c.combinations = body.combinations;
    if (body.activeCombinationId !== undefined) c.activeCombinationId = body.activeCombinationId;
    c.updatedAt = new Date().toISOString();
    return c;
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok({ customization: result });
}
