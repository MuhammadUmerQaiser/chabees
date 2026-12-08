"use client";

import Link from "next/link";
import { ArrowRight, Heart, Package, Truck } from "lucide-react";
import { mainNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Drawer } from "@/components/ui/dialog";
import {
  InstagramIcon,
  TikTokIcon,
  FacebookIcon,
} from "@/components/ui/social-icons";

export function MobileMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="left">
      <nav aria-label="Mobile" className="flex flex-col px-5 py-6">
        <ul className="flex flex-col">
          {mainNav.map((item) => (
            <li key={item.href} className="border-b border-line">
              <Link
                href={item.href}
                onNavigate={onClose}
                className="group flex items-center justify-between py-4 font-display text-3xl"
              >
                {item.label}
                <ArrowRight className="size-5 -translate-x-2 text-gold opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 grid grid-cols-2 gap-3">
          <Link
            href="/favorites"
            onNavigate={onClose}
            className="flex items-center gap-2 bg-bone px-4 py-4 text-sm font-semibold"
          >
            <Heart className="size-4 text-gold" /> Favourites
          </Link>
          <Link
            href="/orders"
            onNavigate={onClose}
            className="flex items-center gap-2 bg-bone px-4 py-4 text-sm font-semibold"
          >
            <Package className="size-4 text-gold" /> My orders
          </Link>
          <Link
            href="/track"
            onNavigate={onClose}
            className="col-span-2 flex items-center gap-2 bg-bone px-4 py-4 text-sm font-semibold"
          >
            <Truck className="size-4 text-gold" /> Track an order
          </Link>
        </div>
        <div className="mt-10 flex items-center gap-5 text-muted">
          <a
            href={siteConfig.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <InstagramIcon className="size-5" />
          </a>
          <a
            href={siteConfig.social.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
          >
            <TikTokIcon className="size-5" />
          </a>
          <a
            href={siteConfig.social.facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            <FacebookIcon className="size-5" />
          </a>
        </div>
      </nav>
    </Drawer>
  );
}
