import Link from "next/link";
import { Landmark, Mail, MapPin } from "lucide-react";
import { footerNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/ui/social-icons";
import { Ornament } from "@/components/ui/misc";
import { NewsletterForm } from "./newsletter-form";

const socials = [
  {
    label: "Instagram",
    href: siteConfig.social.instagram,
    Icon: InstagramIcon,
  },
  { label: "TikTok", href: siteConfig.social.tiktok, Icon: TikTokIcon },
  { label: "Facebook", href: siteConfig.social.facebook, Icon: FacebookIcon },
  {
    label: "WhatsApp",
    href: `https://wa.me/${siteConfig.contact.whatsapp}`,
    Icon: WhatsAppIcon,
  },
];

/** Cached so reading the clock doesn't block static prerendering. */
async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="container-page grid gap-14 py-16 lg:grid-cols-[1.3fr_2fr] lg:py-24">
        <div className="flex max-w-md flex-col gap-6">
          <p className="font-display text-4xl tracking-[0.3em]">CHABEES</p>
          <p className="text-sm leading-relaxed text-paper/60">
            Mughal-inspired embroidery on modern oversized silhouettes. Designed
            and hand-finished in Pakistan.
          </p>
          <div className="flex flex-col gap-3">
            <p className="eyebrow text-gold-light">Join the list</p>
            <p className="text-sm text-paper/60">
              New drops and restocks, first. No spam.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {footerNav.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className="eyebrow mb-5 text-gold-light">{group.title}</p>
              <ul className="flex flex-col gap-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-paper/70 transition-colors hover:text-paper"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <p className="eyebrow mb-5 text-gold-light">Reach us</p>
            <ul className="flex flex-col gap-3 text-sm text-paper/70">
              <li>
                <a
                  href={`https://wa.me/${siteConfig.contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-paper"
                >
                  <WhatsAppIcon className="size-4" />{" "}
                  {siteConfig.contact.whatsappDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="flex items-center gap-2 hover:text-paper"
                >
                  <Mail className="size-4" /> {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4" /> {siteConfig.contact.city}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="container-page">
        <Ornament className="text-gold/60" />
      </div>

      <div className="container-page flex flex-col items-center justify-between gap-6 py-8 text-xs text-paper/50 md:flex-row">
        <p>
          © <CopyrightYear /> CHABEES. All rights reserved.
        </p>
        <p className="flex items-center gap-2">
          <Landmark className="size-3.5" /> Secure ordering · We never ask for
          card details
        </p>
        <ul className="flex items-center gap-4">
          {socials.map(({ label, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-9 items-center justify-center rounded-full border border-paper/15 text-paper/70 transition-colors hover:border-gold hover:text-gold-light"
              >
                <Icon className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
