"use client";

import { useId } from "react";

/**
 * Renders a kente-style fabric strip pattern as live SVG from three
 * recolourable regions: warp stripes, weft blocks, motif.
 * The pattern variant is derived from the pattern id so each design looks
 * distinct; the artwork itself is a preview, not a colour-matched proof.
 */

export type RegionColours = Record<string, string>;

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Darken/lighten a hex colour by a factor (-1..1). */
function shade(hex: string, f: number): string {
  const n = hex.replace("#", "");
  const num = parseInt(n.length === 3 ? n.split("").map((c) => c + c).join("") : n, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const t = f < 0 ? 0 : 255;
  const p = Math.abs(f);
  const mix = (v: number) => Math.round(v + (t - v) * p);
  return `#${((1 << 24) + (mix(r) << 16) + (mix(g) << 8) + mix(b)).toString(16).slice(1)}`;
}

export default function PatternPreview({
  colours,
  patternId = "adwinasa",
  watermark = false,
  className = "",
  label,
}: {
  colours: RegionColours;
  patternId?: string;
  watermark?: boolean;
  className?: string;
  /** Accessible label for the preview. */
  label?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const warp = colours.warp ?? "#C9A227";
  const weft = colours.weft ?? "#8C1D18";
  const motif = colours.motif ?? "#1E5B3C";
  const variant = hash(patternId) % 3;
  const W = 360;
  const H = 480;

  // Warp: vertical stripes across the full cloth.
  const warpStripes = [];
  for (let x = 0; x < W; x += 30) {
    warpStripes.push(
      <rect key={`w${x}`} x={x} y={0} width={12} height={H} fill={shade(warp, -0.25)} opacity={0.85} />,
    );
    warpStripes.push(
      <rect key={`w2${x}`} x={x + 12} y={0} width={3} height={H} fill={shade(warp, 0.35)} opacity={0.7} />,
    );
  }

  // Weft: horizontal bands of blocks.
  const weftBands = [];
  const bandYs = variant === 1 ? [60, 170, 280, 390] : variant === 2 ? [40, 130, 240, 350, 440] : [80, 200, 320, 430];
  for (const y of bandYs) {
    weftBands.push(<rect key={`b${y}`} x={0} y={y} width={W} height={44} fill={weft} opacity={0.92} />);
    weftBands.push(
      <rect key={`bl${y}`} x={0} y={y} width={W} height={4} fill={shade(weft, 0.4)} />,
    );
    weftBands.push(
      <rect key={`bd${y}`} x={0} y={y + 40} width={W} height={4} fill={shade(weft, -0.35)} />,
    );
    // Small blocks inside the band, alternating offset.
    for (let x = (y / 10) % 2 === 0 ? 0 : 22; x < W; x += 45) {
      weftBands.push(
        <rect key={`s${y}-${x}`} x={x} y={y + 10} width={24} height={24} fill={shade(weft, 0.25)} stroke={shade(weft, -0.3)} strokeWidth={1} />,
      );
    }
  }

  // Motif: repeated shapes in the motif colour between the weft bands.
  const motifs = [];
  const motifRows = variant === 2 ? [105, 215, 325] : [15, 125, 245, 365];
  for (const y of motifRows) {
    for (let x = 30; x < W; x += 60) {
      const cx = x + ((y / 10) % 2 === 0 ? 0 : 30);
      if (cx > W - 15) continue;
      if (variant === 1) {
        motifs.push(<circle key={`m${x}-${y}`} cx={cx} cy={y + 18} r={13} fill={motif} stroke={shade(motif, -0.3)} strokeWidth={1.5} />);
        motifs.push(<circle key={`mi${x}-${y}`} cx={cx} cy={y + 18} r={5} fill={shade(motif, 0.45)} />);
      } else if (variant === 2) {
        motifs.push(
          <rect key={`m${x}-${y}`} x={cx - 11} y={y + 7} width={22} height={22} fill={motif} stroke={shade(motif, -0.3)} strokeWidth={1.5} transform={`rotate(45 ${cx} ${y + 18})`} />,
        );
      } else {
        motifs.push(
          <polygon
            key={`m${x}-${y}`}
            points={`${cx},${y + 2} ${cx + 14},${y + 18} ${cx},${y + 34} ${cx - 14},${y + 18}`}
            fill={motif}
            stroke={shade(motif, -0.3)}
            strokeWidth={1.5}
          />,
        );
        motifs.push(<circle key={`md${x}-${y}`} cx={cx} cy={y + 18} r={4} fill={shade(motif, 0.45)} />);
      }
    }
  }

  return (
    <div
      className={`relative select-none overflow-hidden rounded-xl border border-border ${className}`}
      onContextMenu={(e) => {
        if (watermark) e.preventDefault();
      }}
      role="img"
      aria-label={label ?? `Preview of the ${patternId} kente pattern`}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden="true">
        <defs>
          <pattern id={`weave-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={warp} />
            <rect width="6" height="1" fill={shade(warp, -0.12)} />
            <rect width="1" height="6" fill={shade(warp, -0.12)} />
          </pattern>
        </defs>
        <rect width={W} height={H} fill={`url(#weave-${uid})`} />
        {warpStripes}
        {weftBands}
        {motifs}
        {/* Cloth edge: joined strips */}
        {[0, 1, 2].map((i) => (
          <line key={`j${i}`} x1={120 * (i + 1)} y1={0} x2={120 * (i + 1)} y2={H} className="stroke-ink" strokeWidth={1.5} opacity={0.35} />
        ))}
      </svg>
      {watermark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <span className="rotate-[-24deg] whitespace-nowrap text-2xl font-bold tracking-[0.3em] text-white/50 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]">
            KWADAT KENTE
          </span>
        </div>
      )}
    </div>
  );
}
