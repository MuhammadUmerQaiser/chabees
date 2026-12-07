import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  dark: "bg-ink text-paper",
  light: "bg-paper/90 text-ink backdrop-blur",
  gold: "bg-gold text-paper",
  outline: "border border-line text-muted",
} as const;

export function Badge({
  children,
  tone = "dark",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 text-[0.6rem] font-bold tracking-[0.2em] uppercase",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export const badgeLabels = {
  new: "New",
  bestseller: "Bestseller",
  limited: "Limited",
} as const;
