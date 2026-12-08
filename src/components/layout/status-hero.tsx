import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Editorial split layout for status pages (maintenance, 404, …):
 * copy on the left, a line-art illustration on the right (on top on mobile).
 */
export function StatusHero({
  eyebrow,
  title,
  description,
  points,
  actions,
  footnote,
  illustration,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  /** Short reassurance lines shown with gold checkmarks. */
  points?: readonly string[];
  actions?: ReactNode;
  footnote?: ReactNode;
  illustration: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "container-page grid items-center gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:py-12",
        className,
      )}
    >
      <div className="relative mx-auto aspect-square w-full max-w-[17rem] sm:max-w-sm lg:order-last lg:max-w-lg">
        <div aria-hidden className="absolute inset-[6%] rounded-full bg-bone" />
        <div className="relative size-full [&>svg]:size-full">{illustration}</div>
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <p className="eyebrow text-gold-dark">{eyebrow}</p>
        <h1 className="font-display text-5xl leading-[1.02] font-medium tracking-tight sm:text-6xl xl:text-7xl">
          {title}
        </h1>
        <p className="max-w-lg text-[1.05rem] leading-relaxed text-muted">
          {description}
        </p>
        {points && points.length > 0 && (
          <ul className="flex flex-col gap-3">
            {points.map((text) => (
              <li key={text} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                  <Check className="size-3" strokeWidth={2.5} aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        )}
        {actions && <div className="mt-2 flex flex-wrap gap-3">{actions}</div>}
        {footnote}
      </div>
    </div>
  );
}
