"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import DemoBanner from "./DemoBanner";
import ToastHost from "./Toast";

/**
 * Site chrome (demo banner + public header + footer) for PUBLIC pages only.
 *
 * App surfaces have their own complete shells and must NOT show the public
 * chrome — it breaks their SaaS look and wastes vertical space:
 * - /admin/* — admin shell (sidebar + admin header + bottom tabs)
 * - /dashboard — customer shell (slim topbar + bottom tabs)
 * - /customer — guest lookup shell (slim topbar)
 * - /auth/* — standalone logo + centred card
 * - /customize/* — studio dashboard shell (StudioShell slim topbar +
 *   sidebar + bottom bar). No public header, no public footer, no demo
 *   banner: the studio is a dashboard like admin/customer (Darren,
 *   Dec 2026). The public Customize links elsewhere (header nav, shop
 *   banner, product CTA) stay — they are on other public pages.
 * The admin login page is self-contained (logo + card) and needs no public
 * chrome either.
 */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isApp =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/customer" ||
    pathname.startsWith("/customer/") ||
    pathname === "/customize" ||
    pathname.startsWith("/customize/") ||
    pathname.startsWith("/auth/");
  if (isApp) {
    return (
      <>
        {children}
        <ToastHost />
      </>
    );
  }
  return (
    <>
      <DemoBanner />
      <Header />
      {children}
      <Footer />
      <ToastHost />
    </>
  );
}
