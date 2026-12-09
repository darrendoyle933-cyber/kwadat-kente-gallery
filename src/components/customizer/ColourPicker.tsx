"use client";

import { useRef, useState } from "react";
import type { Palette } from "@/lib/types";

/* ---------- colour helpers ---------- */

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h, s: s * 100, l: l * 100 };
}

export function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

function isValidHex(v: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(v.trim());
}

/* ---------- component ---------- */

export default function ColourPicker({
  label,
  value,
  onChange,
  palettes,
}: {
  /** Region label, e.g. "Warp stripes". */
  label: string;
  /** Current colour as #RRGGBB. */
  value: string;
  onChange: (hex: string) => void;
  /** Admin-configured quick-pick palettes. */
  palettes: Palette[];
}) {
  const padRef = useRef<HTMLDivElement>(null);
  const [hexDraft, setHexDraft] = useState(value);
  const rgb = hexToRgb(value) ?? { r: 0, g: 0, b: 0 };
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  // Keep the HEX draft in sync when the value changes from outside (palette click, slider).
  if (
    hexDraft !== value &&
    typeof document !== "undefined" &&
    document.activeElement?.getAttribute("data-hex-input") !== "1"
  ) {
    setHexDraft(value);
  }

  const pickFromPad = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const hue = Math.round(x * 360);
    const sat = Math.round((1 - y) * 100);
    onChange(hslToHex(hue, sat, hsl.l));
  };

  const setHsl = (patch: Partial<{ h: number; s: number; l: number }>) => {
    onChange(hslToHex(patch.h ?? hsl.h, patch.s ?? hsl.s, patch.l ?? hsl.l));
  };

  const setRgb = (patch: Partial<{ r: number; g: number; b: number }>) => {
    onChange(rgbToHex(patch.r ?? rgb.r, patch.g ?? rgb.g, patch.b ?? rgb.b));
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">{label}</span>
        <span className="flex items-center gap-2 text-xs text-muted">
          <span
            className="inline-block h-6 w-6 rounded-full border border-border"
            style={{ backgroundColor: value }}
            aria-hidden="true"
          />
          <span className="font-mono font-semibold text-ink">{value.toUpperCase()}</span>
          <span className="font-mono">
            rgb({rgb.r}, {rgb.g}, {rgb.b})
          </span>
        </span>
      </div>

      {/* Interactive colour spectrum pad: x = hue, y = saturation */}
      <div
        ref={padRef}
        role="slider"
        aria-label={`${label} colour spectrum — hue across, saturation down`}
        aria-valuetext={value}
        tabIndex={0}
        className="relative h-40 w-full cursor-crosshair touch-none rounded-lg"
        style={{
          background:
            "linear-gradient(to top, #808080 0%, transparent 100%), linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
        }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          pickFromPad(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) pickFromPad(e.clientX, e.clientY);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setHsl({ h: (hsl.h + 5) % 360 });
          if (e.key === "ArrowLeft") setHsl({ h: (hsl.h + 355) % 360 });
          if (e.key === "ArrowUp") setHsl({ s: Math.min(100, hsl.s + 5) });
          if (e.key === "ArrowDown") setHsl({ s: Math.max(0, hsl.s - 5) });
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
          style={{ left: `${(hsl.h / 360) * 100}%`, top: `${(1 - hsl.s / 100) * 100}%` }}
        />
      </div>

      {/* Shade / saturation / brightness */}
      <div className="mt-4 space-y-3 text-xs">
        <label className="block">
          <span className="mb-1 flex justify-between">
            <span className="font-semibold">Saturation</span>
            <span className="text-muted">{Math.round(hsl.s)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(hsl.s)}
            onChange={(e) => setHsl({ s: Number(e.target.value) })}
            className="w-full accent-[#C9A227]"
            aria-label={`${label} saturation`}
          />
        </label>
        <label className="block">
          <span className="mb-1 flex justify-between">
            <span className="font-semibold">Brightness</span>
            <span className="text-muted">{Math.round(hsl.l)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(hsl.l)}
            onChange={(e) => setHsl({ l: Number(e.target.value) })}
            className="w-full accent-[#C9A227]"
            aria-label={`${label} brightness`}
          />
        </label>
        <label className="block">
          <span className="mb-1 flex justify-between">
            <span className="font-semibold">Shade</span>
            <span className="text-muted">Hue {Math.round(hsl.h)}°</span>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            value={Math.round(hsl.h)}
            onChange={(e) => setHsl({ h: Number(e.target.value) })}
            className="w-full accent-[#C9A227]"
            aria-label={`${label} hue`}
          />
        </label>
      </div>

      {/* HEX + RGB entry */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block text-xs">
          <span className="mb-1 block font-semibold">HEX</span>
          <input
            type="text"
            data-hex-input="1"
            value={hexDraft}
            onChange={(e) => {
              setHexDraft(e.target.value);
              const v = e.target.value.trim();
              if (isValidHex(v)) onChange(v.toUpperCase());
            }}
            onBlur={() => setHexDraft(value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-sm"
            placeholder="#C9A227"
            aria-label={`${label} HEX value`}
          />
        </label>
        <div className="text-xs">
          <span className="mb-1 block font-semibold">RGB</span>
          <div className="flex gap-1.5">
            {(["r", "g", "b"] as const).map((ch) => (
              <input
                key={ch}
                type="number"
                min={0}
                max={255}
                value={rgb[ch]}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v)) setRgb({ [ch]: Math.max(0, Math.min(255, v)) });
                }}
                className="w-full rounded-lg border border-border bg-bg px-2 py-2 font-mono text-sm"
                aria-label={`${label} ${ch.toUpperCase()} value`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Custom colour (native picker) */}
      <label className="mt-4 flex items-center gap-3 text-xs font-semibold">
        Custom colour
        <input
          type="color"
          value={isValidHex(value) ? value : "#C9A227"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-9 w-12 cursor-pointer rounded border border-border bg-bg p-0.5"
          aria-label={`${label} custom colour picker`}
        />
        <span className="font-normal text-muted">Pick any colour, not only the presets.</span>
      </label>

      {/* Visual palette — admin quick-picks */}
      {palettes.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold">Quick picks (chosen by the gallery)</p>
          <div className="space-y-2">
            {palettes.map((p) => (
              <div key={p.id}>
                <p className="mb-1 text-[11px] text-muted">{p.name}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.colours.map((c) => (
                    <button
                      key={`${p.id}-${c}`}
                      type="button"
                      onClick={() => onChange(c.toUpperCase())}
                      className={`h-8 w-8 rounded-full border-2 ${
                        value.toUpperCase() === c.toUpperCase() ? "border-ink" : "border-border"
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                      aria-label={`Use ${c} for ${label}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
