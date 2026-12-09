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
 * The admin login page is self-contained (logo + card) and needs no public
 * chrome either.
 * The customization studio is a dashboard too: it keeps the public header
 * (so the site stays reachable) but drops the public footer — the studio
 * sidebar carries the same links, and the footer would push the studio
 * overview past one viewport height (Darren's no-scroll rule).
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
    pathname.startsWith("/auth/");
  if (isApp) {
    return (
      <>
        {children}
        <ToastHost />
      </>
    );
  }
  const isStudio = pathname === "/customize" || pathname.startsWith("/customize/");
  if (isStudio) {
    return (
      <>
        <DemoBanner />
        <Header />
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
