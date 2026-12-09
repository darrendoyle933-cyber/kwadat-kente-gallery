import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToastHost from "@/components/Toast";
import DemoBanner from "@/components/DemoBanner";

export const metadata: Metadata = {
  metadataBase: new URL("https://kwadat-kente-gallery.local"),
  title: {
    default: "Kwadat Kente Gallery — Hand-Woven Authentic Ghanaian Kente Since 1995",
    template: "%s — Kwadat Kente Gallery",
  },
  description:
    "Authentic handwoven Ghanaian kente cloth from Accra since 1995. Engagement & wedding fabric, graduation stoles & sashes, custom kente, worldwide shipping. Pay with MoMo or card.",
  icons: {
    icon: "/icons/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Kwadat Kente Gallery Ltd. — Authentic Handwoven Ghanaian Kente",
    description:
      "Authentic handwoven Ghanaian kente cloth from Accra since 1995. Engagement & wedding fabric, graduation stoles & sashes, custom kente, worldwide shipping.",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    type: "website",
    locale: "en_GH",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kwadat Kente Gallery Ltd. — Authentic Handwoven Ghanaian Kente",
    description:
      "Authentic handwoven Ghanaian kente cloth from Accra since 1995. Engagement & wedding fabric, graduation stoles & sashes, custom kente, worldwide shipping.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="Light">
      <body>
        <DemoBanner />
        <Header />
        {children}
        <Footer />
        <ToastHost />
      </body>
    </html>
  );
}
