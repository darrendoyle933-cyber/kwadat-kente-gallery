import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20 text-center">
      <div className="kente-strip mx-auto h-1 w-24" aria-hidden="true" />
      <h1 className="mt-6 font-display text-4xl font-extrabold">That cloth isn&apos;t on this loom</h1>
      <p className="mt-3 leading-relaxed text-muted">
        The page you&apos;re looking for doesn&apos;t exist, or it has moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink">
          Back home
        </Link>
        <Link href="/shop" className="rounded-full border border-ink px-6 py-3 text-sm font-semibold">
          Browse the shop
        </Link>
      </div>
    </main>
  );
}
