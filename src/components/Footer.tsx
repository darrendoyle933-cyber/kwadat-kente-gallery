import Link from "next/link";
import Logo from "./Logo";
import { CONTACT_EMAIL } from "@/lib/format";

export default function Footer() {
  return (
    <footer className="bg-ink text-[#FAF6EF]">
      <div className="kente-strip h-2" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo variant="white" width={96} />
          <p className="mt-4 text-sm leading-relaxed text-[#C9BFA9]">
            Authentic hand-woven Ghanaian kente, woven in Accra since 1995.
          </p>
          <p className="mt-4 text-sm text-[#C9BFA9]">Instagram: @kwadatkente_</p>
        </div>
        <nav aria-label="Shop">
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-white">Shop</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/shop" className="text-[#C9BFA9] hover:text-white">All cloths</Link></li>
            <li><Link href="/shop?category=Kente%20Cloth" className="text-[#C9BFA9] hover:text-white">Kente Cloth</Link></li>
            <li><Link href="/shop?category=Engagement%20%26%20Wedding" className="text-[#C9BFA9] hover:text-white">Engagement &amp; Wedding</Link></li>
            <li><Link href="/shop?category=Graduation" className="text-[#C9BFA9] hover:text-white">Graduation</Link></li>
            <li><Link href="/shop?category=Accessories" className="text-[#C9BFA9] hover:text-white">Accessories</Link></li>
          </ul>
        </nav>
        <nav aria-label="Gallery">
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-white">Gallery</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/customize" className="text-[#C9BFA9] hover:text-white">Customize</Link></li>
            <li><Link href="/about" className="text-[#C9BFA9] hover:text-white">Our Story</Link></li>
            <li><Link href="/services" className="text-[#C9BFA9] hover:text-white">Services</Link></li>
            <li><Link href="/contact" className="text-[#C9BFA9] hover:text-white">Contact</Link></li>
            <li><Link href="/terms" className="text-[#C9BFA9] hover:text-white">Terms &amp; Conditions</Link></li>
          </ul>
        </nav>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-white">Contact</h3>
          <address className="mt-4 space-y-2 text-sm not-italic leading-relaxed text-[#C9BFA9]">
            <p>Studio: 54 Cactus Street, Teshie Nungua Estates, Accra — GPS GZ 027-4626</p>
            <p>Postal: P.O. Box TN 859, Teshie-Nungua Estate, Accra, Ghana</p>
            <p>Hours: Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed</p>
            <p>Phones: +233 594064096 (WhatsApp) and hotline 030 295 3627</p>
            <p>
              Email:{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-white underline">
                {CONTACT_EMAIL}
              </a>
            </p>
            <p>Instagram: @kwadatkente_</p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-center text-xs text-[#C9BFA9]">
          © 2026 Kwadat Kente Gallery Ltd. · Hand-woven in Accra, Ghana · Brand colours derived from kente cloth.
        </p>
      </div>
    </footer>
  );
}
