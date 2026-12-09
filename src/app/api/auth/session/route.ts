import { ok } from "@/lib/api-helpers";
import { getCurrentAdmin, getCurrentCustomer, getCurrentSession } from "@/lib/auth";

/** Who is signed in right now (admin or customer), if anyone.
 * Public pages (e.g. the customizer gallery) use this to hide guest-only
 * copy once the visitor is signed in. */
export async function GET() {
  const session = await getCurrentSession();
  if (!session) return ok({ signedIn: false });
  if (session.userType === "admin") {
    const admin = await getCurrentAdmin();
    return ok({
      signedIn: true,
      userType: "admin",
      name: admin?.name ?? "",
      email: admin?.email ?? "",
    });
  }
  const customer = await getCurrentCustomer();
  return ok({
    signedIn: true,
    userType: "customer",
    name: customer?.name ?? "",
    email: customer?.email ?? "",
  });
}
