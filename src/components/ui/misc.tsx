import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse bg-bone", className)} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 px-6 py-20 text-center",
        className,
      )}
    >
      {icon && (
        <div className="flex size-16 items-center justify-center rounded-full bg-bone text-gold">
          {icon}
        </div>
      )}
      <h2 className="font-display text-3xl">{title}</h2>
      {description && (
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Decorative mehrab-arch ornament used as a section divider. */
export function Ornament({ className }: { className?: string }) {
  return (
    <div className={cn("ornament", className)} aria-hidden>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <path d="M14 2 L18 8 Q22 10 22 16 V26 H6 V16 Q6 10 10 8 Z" />
        <path d="M14 8 L16 11 Q18 12.5 18 16 V22 H10 V16 Q10 12.5 12 11 Z" />
        <circle cx="14" cy="2" r="0.8" fill="currentColor" />
      </svg>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("border-b border-line bg-bone", className)}>
      <div className="container-page flex flex-col items-center gap-3 py-14 text-center sm:py-20">
        {eyebrow && <p className="eyebrow text-gold">{eyebrow}</p>}
        <h1 className="font-display text-5xl font-medium tracking-tight sm:text-6xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-xl text-[0.95rem] leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
    </header>
  );
}
