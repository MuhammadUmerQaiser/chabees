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
      className="flex min-h-dvh flex-col items-center justify-center gap-7 bg-ink px-6 py-20 text-center text-paper"
    >
      <p className="font-display text-3xl font-semibold tracking-[0.32em]">
        {siteConfig.name}
      </p>
      <Ornament className="w-48 text-gold" />
      <h1 className="font-display text-5xl font-medium sm:text-6xl">
        We&apos;ll be right back
      </h1>
      <p className="max-w-md leading-relaxed text-paper/70">
        We&apos;re adding new pieces and polishing a few threads. The store will
        reopen shortly — orders placed earlier are safe and being processed.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <ExternalButtonLink
          href={`https://wa.me/${siteConfig.contact.whatsapp}`}
          variant="light"
        >
          <WhatsAppIcon className="size-4" /> WhatsApp us
        </ExternalButtonLink>
        <ExternalButtonLink
          href={siteConfig.social.instagram}
          variant="outline-light"
        >
          <InstagramIcon className="size-4" /> Instagram
        </ExternalButtonLink>
      </div>
    </main>
  );
}
