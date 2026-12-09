/** Small coloured status pill — shared by dashboard, booking and guest lookup. */

const TONES: Record<string, string> = {
  // entitlement / customization
  available: "bg-green/10 text-green border-green/30",
  "in-progress": "bg-accent/15 text-gold-deep border-accent/40",
  submitted: "bg-accent/15 text-gold-deep border-accent/40",
  used: "bg-muted/15 text-muted border-border",
  expired: "bg-accent-deep/10 text-accent-deep border-accent-deep/30",
  revoked: "bg-accent-deep/10 text-accent-deep border-accent-deep/30",
  "not-activated": "bg-accent-deep/10 text-accent-deep border-accent-deep/30",
  draft: "bg-muted/15 text-muted border-border",
  approved: "bg-green/10 text-green border-green/30",
  rejected: "bg-accent-deep/10 text-accent-deep border-accent-deep/30",
  // orders
  pending: "bg-accent/15 text-gold-deep border-accent/40",
  processing: "bg-accent/15 text-gold-deep border-accent/40",
  completed: "bg-green/10 text-green border-green/30",
  cancelled: "bg-accent-deep/10 text-accent-deep border-accent-deep/30",
  // bookings
  "pending-confirmation": "bg-accent/15 text-gold-deep border-accent/40",
  confirmed: "bg-green/10 text-green border-green/30",
  rescheduled: "bg-accent/15 text-gold-deep border-accent/40",
  // payments
  successful: "bg-green/10 text-green border-green/30",
  failed: "bg-accent-deep/10 text-accent-deep border-accent-deep/30",
  verified: "bg-green/10 text-green border-green/30",
  // additional requests
  "pending-review": "bg-accent/15 text-gold-deep border-accent/40",
  "awaiting-payment": "bg-accent-deep/10 text-accent-deep border-accent-deep/30",
  "payment-confirmed": "bg-green/10 text-green border-green/30",
  activated: "bg-green/10 text-green border-green/30",
  // production stages
  Received: "bg-accent/15 text-gold-deep border-accent/40",
  Weaving: "bg-accent/15 text-gold-deep border-accent/40",
  Ready: "bg-green/10 text-green border-green/30",
  Shipped: "bg-green/10 text-green border-green/30",
  Delivered: "bg-green/10 text-green border-green/30",
};

function pretty(status: string): string {
  return status
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function StatusPill({
  status,
  label,
  className = "",
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const tone = TONES[status] ?? "bg-muted/15 text-muted border-border";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone} ${className}`}
    >
      {label ?? pretty(status)}
    </span>
  );
}
