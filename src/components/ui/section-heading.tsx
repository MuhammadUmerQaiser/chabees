import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  className,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        action &&
          align === "left" &&
          "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div
        className={cn(
          "flex max-w-2xl flex-col gap-3",
          align === "center" && "items-center",
        )}
      >
        {eyebrow && <p className="eyebrow text-gold">{eyebrow}</p>}
        <Heading className="font-display text-4xl leading-[1.05] font-medium tracking-tight text-balance sm:text-5xl">
          {title}
        </Heading>
        {description && (
          <p className="max-w-xl text-[0.95rem] leading-relaxed text-pretty text-muted">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
