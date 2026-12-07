import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const base =
  "relative inline-flex items-center justify-center gap-2 font-semibold uppercase tracking-[0.18em] whitespace-nowrap select-none " +
  "transition-[background-color,color,border-color,opacity,transform] duration-300 ease-(--ease-luxe) " +
  "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

const variants = {
  primary: "bg-ink text-paper hover:bg-ink-soft",
  outline: "border border-ink text-ink hover:bg-ink hover:text-paper",
  light: "bg-paper text-ink hover:bg-bone",
  "outline-light":
    "border border-paper/70 text-paper hover:bg-paper hover:text-ink",
  gold: "bg-gold text-paper hover:bg-gold-dark",
  ghost: "text-ink hover:bg-bone",
  link: "px-0! h-auto! tracking-[0.2em] underline-offset-[6px] decoration-gold hover:underline",
} as const;

const sizes = {
  sm: "h-9 px-4 text-[0.65rem]",
  md: "h-12 px-6 text-[0.7rem]",
  lg: "h-14 px-8 text-xs",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

interface VariantProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function buttonVariants({
  variant = "primary",
  size = "md",
  fullWidth,
}: VariantProps = {}) {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full");
}

export function Button({
  variant,
  size,
  fullWidth,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & VariantProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    />
  );
}

export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...props
}: ComponentProps<typeof Link> & VariantProps) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    />
  );
}

/** External link (WhatsApp, social) — always opens safely in a new tab. */
export function ExternalButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...props
}: Omit<ComponentProps<"a">, "target" | "rel"> & VariantProps) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    />
  );
}
