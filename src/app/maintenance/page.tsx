import type { Metadata } from "next";
import { Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ExternalButtonLink } from "@/components/ui/button";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/social-icons";
import { MaintenanceIllustration } from "@/components/maintenance/maintenance-illustration";

export const metadata: Metadata = {
  title: "We'll be right back",
  robots: { index: false, follow: false },
};

const reassurances = [
  "Orders already placed are safe and being processed.",
  "Payments you've sent are verified as usual.",
  "We're still answering on WhatsApp and Instagram.",
];

/**
 * Shown to shoppers while MAINTENANCE_MODE=on (see src/proxy.ts).
 * Deliberately has no links into the store.
 */
export default function MaintenancePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="container-page flex items-center justify-between gap-4 py-6">
        <p className="font-display text-2xl font-semibold tracking-[0.32em]">
          {siteConfig.name}
        </p>
        <p className="flex items-center gap-2 border border-line px-3 py-1.5 text-[0.65rem] font-semibold tracking-[0.16em] uppercase">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-gold motion-reduce:hidden" />
            <span className="relative size-2 rounded-full bg-gold" />
          </span>
          <span>
            Maintenance<span className="hidden sm:inline"> in progress</span>
          </span>
        </p>
      </header>

      <main
        id="main"
        className="container-page grid flex-1 items-center gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:py-12"
      >
        <div className="relative mx-auto aspect-square w-full max-w-[17rem] sm:max-w-sm lg:order-last lg:max-w-lg">
          <div aria-hidden className="absolute inset-[6%] rounded-full bg-bone" />
          <MaintenanceIllustration className="relative size-full" />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <p className="eyebrow text-gold-dark">Scheduled maintenance</p>
          <h1 className="font-display text-5xl leading-[1.02] font-medium tracking-tight sm:text-6xl xl:text-7xl">
            We&apos;re{" "}
            <em className="font-normal text-gold-dark">re-stitching</em>
            <br className="hidden sm:block" /> the store.
          </h1>
          <p className="max-w-lg text-[1.05rem] leading-relaxed text-muted">
            New pieces are on the hoop and a few threads are being tightened.
            We&apos;ll reopen shortly — thank you for your patience.
          </p>
          <ul className="flex flex-col gap-3">
            {reassurances.map((text) => (
              <li key={text} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                  <Check className="size-3" strokeWidth={2.5} aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-3">
            <ExternalButtonLink
              href={`https://wa.me/${siteConfig.contact.whatsapp}`}
              variant="primary"
            >
              <WhatsAppIcon className="size-4" /> WhatsApp us
            </ExternalButtonLink>
            <ExternalButtonLink href={siteConfig.social.instagram} variant="outline">
              <InstagramIcon className="size-4" /> Instagram
            </ExternalButtonLink>
          </div>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="container-page flex flex-col gap-1 py-5 text-xs text-muted sm:flex-row sm:justify-between">
          <p>{siteConfig.tagline} · Crafted in Pakistan</p>
          <p>
            {siteConfig.contact.hours} · {siteConfig.contact.email}
          </p>
        </div>
      </footer>
    </div>
  );
}
