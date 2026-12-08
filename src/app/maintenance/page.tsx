import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { ExternalButtonLink } from "@/components/ui/button";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/social-icons";
import { StatusHero } from "@/components/layout/status-hero";
import { MaintenanceIllustration } from "@/components/illustrations/maintenance";

export const metadata: Metadata = {
  title: "We'll be right back",
  robots: { index: false, follow: false },
};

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

      <main id="main" className="flex flex-1 items-center">
        <StatusHero
          eyebrow="Scheduled maintenance"
          title={
            <>
              We&apos;re{" "}
              <em className="font-normal text-gold-dark">re-stitching</em>
              <br className="hidden sm:block" /> the store.
            </>
          }
          description="New pieces are on the hoop and a few threads are being tightened. We'll reopen shortly — thank you for your patience."
          points={[
            "Orders already placed are safe and being processed.",
            "Payments you've sent are verified as usual.",
            "We're still answering on WhatsApp and Instagram.",
          ]}
          actions={
            <>
              <ExternalButtonLink
                href={`https://wa.me/${siteConfig.contact.whatsapp}`}
                variant="primary"
              >
                <WhatsAppIcon className="size-4" /> WhatsApp us
              </ExternalButtonLink>
              <ExternalButtonLink
                href={siteConfig.social.instagram}
                variant="outline"
              >
                <InstagramIcon className="size-4" /> Instagram
              </ExternalButtonLink>
            </>
          }
          illustration={<MaintenanceIllustration />}
        />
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
