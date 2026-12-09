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
    <div className="admin-shell min-h-screen bg-bg">
      <div className="kente-strip kente-strip-top" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl">
        <aside className="sticky top-0 hidden h-[calc(100vh-6px)] w-56 shrink-0 flex-col border-r border-border bg-surface px-4 py-5 md:flex">
          <Link href="/admin/overview" className="mb-5 block px-1">
            <p className="font-display text-[19px] font-bold leading-tight">Kwadat Kente Gallery</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Admin dashboard</p>
          </Link>
          <AdminSidebarNav items={visible} />
          {/* Plain-text tip area under a divider (workflow §3 — no card-style blocks). */}
          <div className="mt-auto border-t border-border pt-3">
            <p className="flex items-center gap-2 text-[13px] font-semibold">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-gold-deep">
                {admin.name.charAt(0)}
              </span>
              <span className="min-w-0 truncate">{admin.name}</span>
            </p>
            <p className="mt-1 truncate text-[11px] text-muted">{admin.email}</p>
            <p className="mt-1.5 text-[11px] text-muted">Demo — prices, payments and data are placeholders.</p>
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b border-border bg-surface/80 px-4 py-2.5 backdrop-blur sm:px-6">
            <span className="rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-gold-deep">
              {ROLE_LABELS[admin.role]}
            </span>
            <span className="text-[13px] font-medium">{admin.name}</span>
            <span className="hidden text-[13px] text-muted sm:inline">{admin.email}</span>
            <form action={signOut} className="ml-auto">
              <button type="submit" className="rounded-lg border border-border px-3 py-1.5 text-[13px] transition hover:bg-surface-warm">
                Sign out
              </button>
            </form>
          </header>
          <main className="px-4 pb-24 pt-4 sm:px-6 md:pb-6">{children}</main>
        </div>
      </div>
      <AdminBottomNav items={visible} />
    </div>
  );
}
