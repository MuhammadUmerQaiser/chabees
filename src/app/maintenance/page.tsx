import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { ExternalButtonLink } from "@/components/ui/button";
import { Ornament } from "@/components/ui/misc";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/social-icons";

export const metadata: Metadata = {
  title: "We'll be right back",
  robots: { index: false, follow: false },
};

/**
 * Shown to shoppers while MAINTENANCE_MODE=on (see src/proxy.ts).
 * Deliberately has no header/footer links into the store.
 */
export default function MaintenancePage() {
  return (
    <main
      id="main"
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-bone px-5 py-16"
    >
      {/* Soft gold glow behind the card */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 size-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl"
      />

      <div className="relative flex w-full max-w-xl flex-col items-center gap-6 border border-line bg-paper px-6 py-14 text-center shadow-[0_30px_80px_-50px] shadow-ink/30 sm:px-12">
        <p className="font-display text-3xl font-semibold tracking-[0.32em] text-ink">
          {siteConfig.name}
        </p>
        <Ornament className="w-44 text-gold" />
        <p className="eyebrow text-gold-dark">Back shortly</p>
        <h1 className="font-display text-5xl leading-tight font-medium sm:text-6xl">
          We&apos;ll be right back
        </h1>
        <p className="max-w-md leading-relaxed text-muted">
          We&apos;re adding new pieces and polishing a few threads. The store
          will reopen shortly — orders placed earlier are safe and being
          processed.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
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
        <p className="text-xs text-muted">
          {siteConfig.contact.hours} · {siteConfig.contact.email}
        </p>
      </div>
    </main>
  );
}
