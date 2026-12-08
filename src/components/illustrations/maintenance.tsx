import { cn } from "@/lib/utils";
import {
  ARCH_PATH,
  GuidePath,
  Hoop,
  INNER_ARCH_PATH,
  IllustrationSvg,
  Sparkles,
  StitchPath,
  gearPath,
  still,
} from "./parts";

/**
 * "Under maintenance": a mehrab motif being stitched on the hoop, a
 * working needle and turning gears.
 */
export function MaintenanceIllustration({ className }: { className?: string }) {
  return (
    <IllustrationSvg
      label="An embroidery hoop with a half-stitched arch, a needle and turning gears"
      className={className}
    >
      <Hoop />
      <GuidePath d={ARCH_PATH} />
      <StitchPath d={ARCH_PATH} />

      {/* Inner arch + finished flower */}
      <path d={INNER_ARCH_PATH} stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
      <g className="stroke-gold-dark" strokeWidth="2" strokeLinecap="round">
        <circle cx="190" cy="246" r="5" className="fill-gold/30" />
        <path d="M190 233c-5-6-5-12 0-16 5 4 5 10 0 16ZM190 259c-5 6-5 12 0 16 5-4 5-10 0-16ZM177 246c-6-5-12-5-16 0 4 5 10 5 16 0ZM203 246c6-5 12-5 16 0-4 5-10 5-16 0Z" />
        <path d="M190 275v25M178 300c4-8 8-12 12-12s8 4 12 12" />
      </g>
      <path d="M110 300h160" stroke="currentColor" strokeWidth="1" opacity="0.35" />

      {/* Thread + needle */}
      <path d="M250 300c22-8 38-56 46-150" className="stroke-gold" strokeWidth="1.5" strokeLinecap="round" />
      <g className={cn("animate-needle", still)}>
        <path d="M296 150 344 68" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="338" cy="78" rx="2.5" ry="6" transform="rotate(30 338 78)" className="fill-paper" stroke="currentColor" strokeWidth="1.5" />
      </g>

      {/* Gears */}
      <g className={cn("origin-center animate-spin-slow [transform-box:fill-box]", still)}>
        <path d={gearPath(318, 318, 40, 32, 12)} className="fill-paper" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="318" cy="318" r="20" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
        <circle cx="318" cy="318" r="8" className="stroke-gold" strokeWidth="2.5" />
      </g>
      <g className={cn("origin-center animate-spin-slow [animation-direction:reverse] [transform-box:fill-box]", still)}>
        <path d={gearPath(370, 262, 22, 16.5, 8, 0.5)} className="fill-paper" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="370" cy="262" r="5" className="fill-gold" />
      </g>

      <Sparkles points={[[62, 127, 7], [330, 35, 5], [48, 305, 5]]} />
    </IllustrationSvg>
  );
}
