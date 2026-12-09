/** GH₵ formatting — literal "GH₵" prefix + grouped digits (brief §6).
 * Deliberately NOT Intl currency style: some browsers/ICU builds render
 * the GHS symbol differently, so the symbol is hard-coded here and can
 * never come out as £ or anything else. */
export function ghs(n: number): string {
  const sign = n < 0 ? "-" : "";
  return `${sign}GH₵${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
}

/** Short date without the year — "8 Dec". For narrow table columns where
 * the full "8 Dec 2026" would clip. */
export function fmtDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
  });
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toYMD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

export const WHATSAPP_NUMBER = "233594064096";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

export function waLink(message: string): string {
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export const CONTACT_EMAIL = "kwadat.kente@gmail.com";
