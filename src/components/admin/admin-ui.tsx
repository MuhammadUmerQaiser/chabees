import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-4xl font-medium sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

/** White card used for every admin section. */
export function Panel({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("min-w-0 border border-line bg-paper", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          {title && <h2 className="eyebrow">{title}</h2>}
          {actions}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "gold" | "danger";
}) {
  return (
    <div className="border border-line bg-paper p-5">
      <p className="eyebrow text-muted">{label}</p>
      <p
        className={cn(
          "mt-3 font-display text-4xl font-medium tabular-nums",
          tone === "gold" && "text-gold-dark",
          tone === "danger" && "text-danger",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** Explains that the panel runs in static (browser-only) mode. */
export function StaticModeNotice({ children }: { children?: ReactNode }) {
  return (
    <div className="mb-8 flex gap-3 border border-gold/40 bg-gold/10 p-4 text-sm text-ink-soft">
      <Info className="mt-0.5 size-4 shrink-0 text-gold-dark" aria-hidden />
      <p>
        <strong className="font-semibold text-ink">Static mode.</strong>{" "}
        {children ??
          "Changes are saved in this browser only and don't change the live store yet. They'll go live once the backend is connected."}
      </p>
    </div>
  );
}

/** Shared table styles for admin lists. */
export const table = {
  wrap: "overflow-x-auto",
  table: "w-full min-w-[640px] text-left text-sm",
  th: "border-b border-line px-4 py-3 text-[0.65rem] font-semibold tracking-[0.16em] text-muted uppercase whitespace-nowrap",
  td: "border-b border-line px-4 py-3 align-middle",
  row: "transition-colors hover:bg-bone/60",
} as const;
