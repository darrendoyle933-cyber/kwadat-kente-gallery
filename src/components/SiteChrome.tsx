"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import DemoBanner from "./DemoBanner";
import ToastHost from "./Toast";

/**
 * Site chrome (demo banner + public header + footer) for public and customer
 * pages. Admin routes (/admin/*) have their own complete shell — sidebar,
 * admin header, sign-out — so the public header/footer are hidden there;
 * they cost ~590px of vertical space and made the admin overview impossible
 * to fit in a 1440×900 viewport. The admin login page is self-contained
 * (logo + card) and needs no public chrome either.
 */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (isAdmin) {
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
