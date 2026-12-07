import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

interface IconButtonProps extends ComponentProps<"button"> {
  /** Required: icon-only buttons must have an accessible name. */
  label: string;
}

export function IconButton({
  label,
  className,
  type = "button",
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-ink/5 disabled:opacity-40",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** Small count bubble for icons (cart / favourites). */
export function CountBadge({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "absolute -top-0.5 -right-0.5 flex min-w-[18px] animate-fade-in items-center justify-center rounded-full bg-gold px-1 text-[10px] leading-[18px] font-bold text-paper",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
