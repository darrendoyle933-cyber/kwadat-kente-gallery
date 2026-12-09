import Link from "next/link";
import { redirect } from "next/navigation";
import { destroySession, getCurrentAdmin, canAccess, ROLE_LABELS, type AdminModule } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { AdminBottomNav, AdminSidebarNav, type AdminNavItem } from "@/components/admin/AdminMobileNav";

const NAV: { href: string; label: string; module: AdminModule }[] = [
  { href: "/admin/overview", label: "Overview", module: "overview" },
  { href: "/admin/customers", label: "Customers", module: "customers" },
  { href: "/admin/products", label: "Products & Fabric", module: "products" },
  { href: "/admin/consultations", label: "Consultations", module: "consultations" },
  { href: "/admin/customizations", label: "Customizations", module: "customizations" },
  { href: "/admin/orders", label: "Orders", module: "orders" },
  { href: "/admin/payments", label: "Payments", module: "payments" },
  { href: "/admin/design", label: "Design & Security", module: "design" },
  { href: "/admin/reports", label: "Reports", module: "reports" },
  { href: "/admin/settings", label: "Settings", module: "settings" },
  { href: "/admin/audit", label: "Audit Log", module: "audit" },
];

async function signOut() {
  "use server";
  await destroySession();
  redirect("/admin");
}

/**
 * Dashboard shell for /admin/* EXCEPT the login page: when there is no admin
 * session this renders the child bare (the login page lives at /admin and
 * redirects signed-in admins to /admin/overview itself).
 *
 * Mobile: NO sidebar — a bottom tab bar (3 main + More sheet) instead.
 * Desktop: detailed sidebar with a unique icon, active state and count
 * badges per section.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();
  if (!admin) return <>{children}</>;

  const db = readDb();
  const badges: Partial<Record<AdminModule, number>> = {
    orders: db.orders.filter((o) => o.status === "pending").length,
    consultations: db.bookings.filter((b) => b.status === "pending-confirmation").length,
    customizations: db.additionalRequests.filter((r) => r.status === "pending-review").length,
    payments: db.payments.filter((p) => p.status === "pending").length,
  };
  const visible: AdminNavItem[] = NAV.filter((n) => canAccess(admin.role, n.module)).map((n) => ({
    ...n,
    badge: badges[n.module] || undefined,
  }));

  return (
    <div className="min-h-screen bg-bg">
      <div className="kente-strip kente-strip-top" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl">
        <aside className="sticky top-0 hidden h-[calc(100vh-6px)] w-60 shrink-0 flex-col border-r border-border bg-surface px-4 py-6 md:flex">
          <Link href="/admin/overview" className="block">
            <p className="font-display text-lg font-bold leading-tight">Kwadat Kente Gallery</p>
            <p className="mb-6 text-xs uppercase tracking-wide text-muted">Admin dashboard</p>
          </Link>
          <AdminSidebarNav items={visible} />
          <p className="mt-auto text-xs text-muted">Demo — prices, payments and data are placeholders.</p>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6">
            <span className="rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-[#7a5f0a]">
              {ROLE_LABELS[admin.role]}
            </span>
            <span className="text-sm font-medium">{admin.name}</span>
            <span className="hidden text-sm text-muted sm:inline">{admin.email}</span>
            <form action={signOut} className="ml-auto">
              <button type="submit" className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface-warm">
                Sign out
              </button>
            </form>
          </header>
          <main className="px-4 pb-24 pt-6 sm:px-6 md:pb-6">{children}</main>
        </div>
      </div>
      <AdminBottomNav items={visible} />
    </div>
  );
}
