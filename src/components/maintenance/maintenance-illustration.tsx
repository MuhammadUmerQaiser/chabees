import { cn } from "@/lib/utils";

/** Closed SVG path for a gear with trapezoid teeth. */
function gearPath(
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

/**
 * Line-art "under maintenance" illustration: an embroidery hoop with a
 * mehrab motif being stitched, a working needle and turning gears.
 * Colours come from currentColor + token classes; motion stops when the
 * user prefers reduced motion.
 */
export function MaintenanceIllustration({ className }: { className?: string }) {
  const still = "motion-reduce:animate-none";
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      role="img"
      aria-label="An embroidery hoop with a half-stitched arch, a needle and turning gears"
      className={cn("text-ink", className)}
    >
      {/* Hoop: fabric, double wooden ring and clamp */}
      <circle cx="190" cy="215" r="138" className="fill-paper" />
      <circle cx="190" cy="215" r="138" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="190" cy="215" r="126" stroke="currentColor" strokeWidth="1" opacity="0.35" />
      <rect x="176" y="64" width="28" height="18" rx="3" className="fill-paper" stroke="currentColor" strokeWidth="2" />
      <path d="M182 64V52h16v12M184 52h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />

      {/* Motif guide (unstitched) */}
      <path
        d="M130 300V205c0-34 24-52 44-62l16-35 16 35c20 10 44 28 44 62v95"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="3 7"
        strokeLinecap="round"
        opacity="0.3"
      />
      {/* Motif being stitched */}
      <path
        d="M130 300V205c0-34 24-52 44-62l16-35 16 35c20 10 44 28 44 62v95"
        pathLength={1}
        strokeDasharray="1"
        className={cn("animate-stitch stroke-gold", still)}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner arch + finished flower */}
      <path
        d="M158 300v-78c0-20 14-32 32-40 18 8 32 20 32 40v78"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.55"
      />
      <g className="stroke-gold-dark" strokeWidth="2" strokeLinecap="round">
        <circle cx="190" cy="246" r="5" className="fill-gold/30" />
        <path d="M190 233c-5-6-5-12 0-16 5 4 5 10 0 16ZM190 259c-5 6-5 12 0 16 5-4 5-10 0-16ZM177 246c-6-5-12-5-16 0 4 5 10 5 16 0ZM203 246c6-5 12-5 16 0-4 5-10 5-16 0Z" />
        <path d="M190 275v25M178 300c4-8 8-12 12-12s8 4 12 12" />
      </g>
      <path d="M110 300h160" stroke="currentColor" strokeWidth="1" opacity="0.35" />

      {/* Thread + needle */}
      <path
        d="M250 300c22-8 38-56 46-150"
        className="stroke-gold"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <g className={cn("animate-needle", still)}>
        <path d="M296 150 344 68" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="338" cy="78" rx="2.5" ry="6" transform="rotate(30 338 78)" className="fill-paper" stroke="currentColor" strokeWidth="1.5" />
      </g>

      {/* Gears */}
      <g className={cn("origin-center animate-spin-slow [transform-box:fill-box]", still)}>
        <path
          d={gearPath(318, 318, 40, 32, 12)}
          className="fill-paper"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="318" cy="318" r="20" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
        <circle cx="318" cy="318" r="8" className="stroke-gold" strokeWidth="2.5" />
      </g>
      <g className={cn("origin-center animate-spin-slow [animation-direction:reverse] [transform-box:fill-box]", still)}>
        <path
          d={gearPath(370, 262, 22, 16.5, 8, 0.5)}
          className="fill-paper"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="370" cy="262" r="5" className="fill-gold" />
      </g>

      {/* Sparkles */}
      <g className="stroke-gold" strokeWidth="1.5" strokeLinecap="round">
        <path d="M62 120v14M55 127h14" />
        <path d="M330 30v10M325 35h10" />
        <path d="M48 300v10M43 305h10" />
      </g>
    </svg>
  );
}
