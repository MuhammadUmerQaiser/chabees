import type { Metadata } from "next";
import { Clock, Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ExternalButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/social-icons";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Talk to CHABEES on WhatsApp or email — orders, sizing, custom requests.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact, social } = siteConfig;
  const cards = [
    {
      icon: WhatsAppIcon,
      title: "WhatsApp",
      text: "Fastest for orders, payment screenshots and sizing help.",
      value: contact.whatsappDisplay,
      href: `https://wa.me/${contact.whatsapp}`,
      cta: "Chat with us",
    },
    {
      icon: Mail,
      title: "Email",
      text: "For collaborations, bulk orders and everything else.",
      value: contact.email,
      href: `mailto:${contact.email}`,
      cta: "Send an email",
    },
    {
      icon: InstagramIcon,
      title: "Instagram",
      text: "New drops, styling and behind-the-scenes from the studio.",
      value: "@chabees",
      href: social.instagram,
      cta: "Follow us",
    },
  ];

  return (
    <>
      <PageHeader eyebrow="We're here to help" title="Contact us" />
      <div className="container-page max-w-6xl py-14">
        <div className="grid gap-6 md:grid-cols-3">
          {cards.map(({ icon: Icon, title, text, value, href, cta }) => (
            <div
              key={title}
              className="flex flex-col gap-4 border border-line p-8 transition-colors hover:border-ink"
            >
              <Icon className="size-6 text-gold" strokeWidth={1.5} />
              <h2 className="font-display text-3xl">{title}</h2>
              <p className="text-sm leading-relaxed text-muted">{text}</p>
              <p className="font-semibold">{value}</p>
              <ExternalButtonLink
                href={href}
                variant="outline"
                size="sm"
                className="mt-auto self-start"
              >
                {cta}
              </ExternalButtonLink>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-4 bg-bone p-8 text-sm sm:flex-row sm:gap-10">
          <p className="flex items-center gap-2">
            <Clock className="size-4 text-gold" aria-hidden /> {contact.hours}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="size-4 text-gold" aria-hidden /> {contact.city} ·
            Online only
          </p>
        </div>
      </div>
    </>
  );
}
