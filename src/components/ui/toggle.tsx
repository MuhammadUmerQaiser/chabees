"use client";

import { cn } from "@/lib/utils";

/** Accessible on/off switch (checkbox with switch role). */
export function Toggle({
  label,
  checked,
  onChange,
  className,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <label className={cn("flex items-center gap-3 text-sm", className)}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative h-6 w-11 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-paper after:transition-transform peer-checked:after:translate-x-5"
      />
      {label}
    </label>
  );
}
