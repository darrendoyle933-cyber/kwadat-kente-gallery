import type { ReactNode } from "react";
import Logo from "./Logo";

/**
 * Two-column auth layout (Darren, Dec 2026): brand panel + form column.
 *
 * Desktop (≥768px): left column is the brand/visual (Kwadat logo on a
 * weaving photo, one short line, contact), right column is the sign-in
 * form, centred. Mobile (<768px): one column with the FORM FIRST and the
 * brand panel below it.
 *
 * No public header/footer on auth pages (SiteChrome renders /auth/* bare).
 */
export default function AuthSplit({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-bg text-ink">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col md:flex-row">
        {/* Brand panel — below the form on mobile, left column on desktop. */}
        <div className="relative order-2 flex min-h-[300px] flex-col justify-end overflow-hidden bg-ink md:order-1 md:min-h-screen md:w-1/2">
          <img
            src="/images/hands-weaving.jpg"
            alt="A weaver's hands at the loom"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink/60" aria-hidden="true" />
          <div className="relative p-6 sm:p-10">
            <Logo width={180} variant="white" />
            <p className="mt-6 font-display text-2xl font-bold leading-tight text-white">
              Hand-woven kente, made to order.
            </p>
            <p className="mt-2 max-w-sm text-sm text-white/85">
              Authentic Ghanaian kente from Kwadat Kente Gallery — Accra, since 1995.
            </p>
            <p className="mt-4 text-xs text-white/70">
              kwadat.kente@gmail.com · +233 594064096 · 54 Cactus Street, Teshie-Nungua, Accra
            </p>
          </div>
        </div>
        {/* Form column — first on mobile, right column on desktop. */}
        <div className="order-1 flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 md:order-2 md:w-1/2">
          <div className="mx-auto w-full max-w-md">
            <h1 className="font-display text-3xl font-bold">{title}</h1>
            {subtitle ? <p className="mt-2 text-sm text-muted">{subtitle}</p> : null}
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
