import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Accessible accordion on native <details>/<summary> — zero JS, works
 * before hydration, keyboard + screen-reader friendly out of the box.
 */
export function AccordionItem({
  title,
  children,
  defaultOpen,
  className,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <details
      open={defaultOpen}
      className={cn("group border-b border-line", className)}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left [&::-webkit-details-marker]:hidden">
        <span className="eyebrow">{title}</span>
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 transition-transform duration-300 ease-(--ease-luxe) group-open:rotate-180"
        />
      </summary>
      <div className="pb-6 text-[0.92rem] leading-relaxed text-ink-soft">
        {children}
      </div>
    </details>
  );
}

export function Accordion({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-t border-line", className)}>{children}</div>
  );
}
