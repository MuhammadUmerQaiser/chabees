import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { StatusHero } from "@/components/layout/status-hero";
import { StoreShell } from "@/components/layout/store-shell";
import { NotFoundIllustration } from "@/components/illustrations/not-found";

const helpfulLinks = [
  { label: "New arrivals", href: "/shop?sort=newest" },
  { label: "Track an order", href: "/track" },
  { label: "Size guide", href: "/size-guide" },
  { label: "Contact us", href: "/contact" },
] as const;

export default function NotFound() {
  return (
    <StoreShell>
      <StatusHero
        className="min-h-[70vh] py-14 lg:py-20"
        eyebrow="Error 404"
        title={
          <>
            This thread{" "}
            <em className="font-normal text-gold-dark">came loose.</em>
          </>
        }
        description="The page you're looking for has slipped off the pattern — it may have moved, sold out or never existed. Let's get you back on the path."
        actions={
          <>
            <ButtonLink href="/shop">Shop the collection</ButtonLink>
            <ButtonLink href="/" variant="outline">
              Go home
            </ButtonLink>
          </>
        }
        footnote={
          <nav aria-label="Helpful links" className="mt-4 border-t border-line pt-6">
            <p className="eyebrow mb-3 text-muted">Or try</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {helpfulLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="group inline-flex items-center gap-1.5 text-sm font-medium underline-offset-[6px] decoration-gold hover:underline"
                  >
                    {l.label}
                    <ArrowRight
                      className="size-3.5 text-gold transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        }
        illustration={<NotFoundIllustration />}
      />
    </StoreShell>
  );
}
