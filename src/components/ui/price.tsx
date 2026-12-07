import { cn, formatPrice } from "@/lib/utils";

export function Price({
  amount,
  compareAt,
  className,
  size = "md",
}: {
  amount: number;
  compareAt?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const onSale = compareAt !== undefined && compareAt > amount;
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-2 tabular-nums",
        size === "sm" && "text-sm",
        size === "md" && "text-[0.95rem]",
        size === "lg" && "text-xl",
        className,
      )}
    >
      <span className={cn("font-semibold", onSale && "text-gold-dark")}>
        {formatPrice(amount)}
      </span>
      {onSale && (
        <>
          <span className="sr-only">, reduced from</span>
          <s className="text-[0.85em] text-muted">{formatPrice(compareAt)}</s>
        </>
      )}
    </span>
  );
}
