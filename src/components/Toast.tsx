"use client";

import { useEffect, useState } from "react";

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent("kk-toast", { detail: { message } }));
}

export default function ToastHost() {
  const [items, setItems] = useState<{ id: number; message: string }[]>([]);
  useEffect(() => {
    const onToast = (e: Event) => {
      const message = (e as CustomEvent<{ message: string }>).detail.message;
      const id = Date.now() + Math.random();
      setItems((prev) => [...prev, { id, message }]);
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== id)), 4000);
    };
    window.addEventListener("kk-toast", onToast);
    return () => window.removeEventListener("kk-toast", onToast);
  }, []);
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className="w-full rounded-xl bg-ink px-4 py-3 text-sm text-bg shadow-lg">
          {t.message}
        </div>
      ))}
    </div>
  );
}
