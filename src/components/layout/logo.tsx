import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Brand wordmark. When the real logo arrives, drop the SVG in
 * /public/brand/ and render it here with next/image — every header,
 * footer and email uses this component, so it's a one-file change.
 */
export function Logo({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <Link
      href="/"
      aria-label="CHABEES — home"
      className={cn(
        "font-display text-[1.65rem] leading-none font-semibold tracking-[0.32em] transition-colors",
        tone === "dark" ? "text-ink" : "text-paper",
        className,
      )}
    >
      CHABEES
    </Link>
  );
}
