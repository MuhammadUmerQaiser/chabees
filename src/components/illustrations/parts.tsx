import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Shared building blocks for the brand's line-art illustrations
 * (maintenance, 404…). All drawn on a 400×400 viewBox; colours use
 * currentColor + token classes, never hex.
 */

/** Stops CSS animations for users who prefer reduced motion. */
export const still = "motion-reduce:animate-none";

/** Outer mehrab arch (pointed dome), drawn inside the hoop. */
export const ARCH_PATH =
  "M130 300V205c0-34 24-52 44-62l16-35 16 35c20 10 44 28 44 62v95";
/** Inner arch, the "window". */
export const INNER_ARCH_PATH =
  "M158 300v-78c0-20 14-32 32-40 18 8 32 20 32 40v78";

export function IllustrationSvg({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      role="img"
      aria-label={label}
      className={cn("text-ink", className)}
    >
      {children}
    </svg>
  );
}

/** Embroidery hoop: fabric, double ring and the tightening clamp. */
export function Hoop({ cx = 190, cy = 215 }: { cx?: number; cy?: number }) {
  const top = cy - 151;
  return (
    <g>
      <circle cx={cx} cy={cy} r="138" className="fill-paper" />
      <circle cx={cx} cy={cy} r="138" stroke="currentColor" strokeWidth="2.5" />
      <circle cx={cx} cy={cy} r="126" stroke="currentColor" strokeWidth="1" opacity="0.35" />
      <rect x={cx - 14} y={top} width="28" height="18" rx="3" className="fill-paper" stroke="currentColor" strokeWidth="2" />
      <path
        d={`M${cx - 8} ${top}v-12h16v12M${cx - 6} ${top - 12}h12`}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Dotted pattern guide — the part of a design not yet stitched. */
export function GuidePath({ d, opacity = 0.3 }: { d: string; opacity?: number }) {
  return (
    <path
      d={d}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="3 7"
      strokeLinecap="round"
      opacity={opacity}
    />
  );
}

/** A thread that draws itself in, back and forth. */
export function StitchPath({
  d,
  className,
  width = 3,
}: {
  d: string;
  className?: string;
  width?: number;
}) {
  return (
    <path
      d={d}
      pathLength={1}
      strokeDasharray="1"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("animate-stitch stroke-gold", still, className)}
    />
  );
}

export function Sparkles({ points }: { points: [number, number, number][] }) {
  return (
    <g className="stroke-gold" strokeWidth="1.5" strokeLinecap="round">
      {points.map(([x, y, s], i) => (
        <path key={i} d={`M${x} ${y - s}v${s * 2}M${x - s} ${y}h${s * 2}`} />
      ))}
    </g>
  );
}

/** Closed SVG path for a gear with trapezoid teeth. */
export function gearPath(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  teeth: number,
  phase = 0,
): string {
  const step = (Math.PI * 2) / teeth;
  const pt = (r: number, a: number) =>
    `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i + phase) * step;
    parts.push(
      `${i === 0 ? "M" : "L"}${pt(inner, a)}`,
      `L${pt(outer, a + step * 0.15)}`,
      `L${pt(outer, a + step * 0.4)}`,
      `L${pt(inner, a + step * 0.55)}`,
    );
  }
  return `${parts.join(" ")} Z`;
}
