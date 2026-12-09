import { SHIPPING_RATES, err, ok, readBody } from "@/lib/api-helpers";
import { getCurrentCustomer } from "@/lib/auth";
import { mutate, nextRef, nowIso, notify, uid } from "@/lib/db";
import type { OrderItem } from "@/lib/types";

const AREAS = ["Accra", "Kumasi", "Elsewhere in Ghana", "Outside Ghana"] as const;
const METHODS = ["momo-mtn", "momo-telecel", "momo-airteltigo", "card"] as const;

export async function POST(req: Request) {
  const body = await readBody<{
    items?: { productId?: string; colourway?: string; pattern?: string; length?: string; quantity?: number }[];
    customerName?: string; customerEmail?: string; customerPhone?: string;
    deliveryAddress?: string; deliveryArea?: string; paymentMethod?: string; termsAccepted?: boolean;
  }>(req);
  const { items, customerName, customerEmail, customerPhone, deliveryAddress, deliveryArea, paymentMethod, termsAccepted } = body;
  if (!termsAccepted) return err("Please read and agree to the Terms & Conditions first.", 400);
  if (!items || items.length === 0) return err("Your cart is empty.", 400);
  if (!customerName || !customerEmail || !customerPhone || !deliveryAddress) {
    return err("Name, email, phone and delivery address are required.", 400);
  }
  if (!AREAS.includes(deliveryArea as (typeof AREAS)[number])) return err("Choose a delivery area.", 400);
  if (!METHODS.includes(paymentMethod as (typeof METHODS)[number])) return err("Choose a payment method.", 400);

  const customer = await getCurrentCustomer();
  const result = await mutate((db) => {
    // Server computes all money from server prices — never trust client totals.
    const orderItems: OrderItem[] = items.map((it) => {
      const p = db.products.find((x) => x.id === it.productId && x.active);
      if (!p) throw new Error(`Product not found: ${it.productId}`);
      if (p.stock < (it.quantity ?? 1)) throw new Error(`${p.name} is out of stock in the requested quantity.`);
      const qty = Math.max(1, Math.min(99, Math.floor(it.quantity ?? 1)));
      return {
        productId: p.id,
        name: p.name,
        colourway: it.colourway ?? p.colourways[0],
        pattern: it.pattern ?? p.patterns[0],
        length: it.length ?? p.lengths[0],
        quantity: qty,
        unitPrice: p.price,
        lineTotal: qty * p.price,
      };
    });
    const subtotal = orderItems.reduce((s, i) => s + i.lineTotal, 0);
    const shipping = SHIPPING_RATES[deliveryArea as string];
    const total = subtotal + shipping;
    const depositDue = Math.round(total * 0.7); // 70% deposit (client T&Cs)
    const ref = nextRef(db, "order", "KK");
    const order = {
      id: uid("or"),
      ref,
      customerId: customer?.id ?? null,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      deliveryArea: deliveryArea as (typeof AREAS)[number],
      items: orderItems,
      subtotal,
      shipping,
      total,
      depositDue,
      depositPaid: 0,
      balanceDue: total,
      status: "pending" as const,
      productionStage: "Received" as const,
      paymentMethod: paymentMethod as (typeof METHODS)[number],
      termsAccepted: true,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    db.orders.unshift(order);
    for (const it of orderItems) {
      const p = db.products.find((x) => x.id === it.productId);
      if (p) p.stock -= it.quantity;
    }
    const payment = {
      id: uid("py"),
      ref: nextRef(db, "payment", "PAY"),
      purpose: "order" as const,
      orderId: order.id,
      customizationId: null,
      additionalRequestId: null,
      customerId: customer?.id ?? null,
      customerName: order.customerName,
      amount: depositDue,
      method: order.paymentMethod,
      status: "pending" as const,
      providerRef: null,
      verified: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    db.payments.unshift(payment);
    notify(db, {
      target: "admin",
      customerId: null,
      type: "order",
      title: `New order ${ref}`,
      body: `${order.customerName} placed an order (GH₵${total.toLocaleString()}). Deposit due GH₵${depositDue.toLocaleString()}.`,
    });
    return { order, payment };
  }).catch((e: Error) => err(e.message, 400));
  if (result instanceof Response) return result;
  return ok(result, 201);
}
