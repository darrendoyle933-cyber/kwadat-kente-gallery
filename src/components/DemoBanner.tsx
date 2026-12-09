/** Small muted demo notice — shown on pages with demo/simulated behaviour. */
export default function DemoBanner({ text }: { text?: string }) {
  return (
    <p className="border-b border-border bg-surface-warm px-4 py-2 text-center text-xs text-muted">
      {text ?? "Demo — prices, payments and data are placeholders. No real money moves."}
    </p>
  );
}
