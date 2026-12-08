import { cn } from "@/lib/utils";
import {
  ARCH_PATH,
  GuidePath,
  Hoop,
  IllustrationSvg,
  Sparkles,
  StitchPath,
  still,
} from "./parts";

/**
 * 404: "404" stitched on an empty hoop, the thread unravelling off the
 * edge to a spool that has rolled away, the needle dropped beside it.
 */
export function NotFoundIllustration({ className }: { className?: string }) {
  return (
    <IllustrationSvg
      label="An embroidery hoop with 404 stitched on it and the thread unravelling to a dropped spool"
      className={className}
    >
      <Hoop />
      <GuidePath d={ARCH_PATH} opacity={0.15} />

      {/* "404" in running stitches */}
      <text
        x="190"
        y="244"
        textAnchor="middle"
        className="fill-none stroke-gold-dark font-display"
        fontSize="92"
        fontWeight="500"
        strokeWidth="2"
        strokeDasharray="6 4"
        strokeLinecap="round"
      >
        404
      </text>
      <path d="M120 272h140" stroke="currentColor" strokeWidth="1" opacity="0.3" />

      {/* Thread unravelling off the hoop to the spool */}
      <StitchPath
        width={1.75}
        d="M258 214c22 4 32 22 28 44-3 20-26 26-30 8-4-17 20-24 36-12 18 13 20 40 36 50 10 6 20 4 26-2"
      />

      {/* Spool, rolled away */}
      <g transform="rotate(-24 348 326)">
        <rect x="324" y="300" width="48" height="9" rx="2" className="fill-paper" stroke="currentColor" strokeWidth="2" />
        <rect x="324" y="343" width="48" height="9" rx="2" className="fill-paper" stroke="currentColor" strokeWidth="2" />
        <rect x="331" y="309" width="34" height="34" className="fill-gold/25" stroke="currentColor" strokeWidth="2" />
        <path d="M331 316h34M331 323h34M331 330h34M331 337h34" className="stroke-gold-dark" strokeWidth="1.2" />
      </g>

      {/* Dropped needle */}
      <g className={cn("animate-needle", still)}>
        <path d="M42 352 128 326" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="118" cy="329" rx="2.5" ry="6" transform="rotate(73 118 329)" className="fill-paper" stroke="currentColor" strokeWidth="1.5" />
      </g>

      <Sparkles points={[[62, 127, 7], [340, 60, 5], [372, 200, 4]]} />
    </IllustrationSvg>
  );
}
