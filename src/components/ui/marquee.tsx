import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Pure-CSS infinite marquee. Content is duplicated once for a seamless
 * loop; the copy is aria-hidden. Pauses on hover and for reduced motion.
 */
export function Marquee({
  items,
  className,
  separator = <span className="mx-6 text-gold">✦</span>,
}: {
  items: readonly ReactNode[];
  className?: string;
  separator?: ReactNode;
}) {
  const row = (hidden?: boolean) => (
    <div
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {items.map((item, i) => (
        <Fragment key={i}>
          <span className="whitespace-nowrap">{item}</span>
          {separator}
        </Fragment>
      ))}
    </div>
  );

  return (
    <div className={cn("group flex overflow-hidden", className)}>
      <div className="flex animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {row()}
        {row(true)}
      </div>
    </div>
  );
}
