"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { mainNav } from "@/config/navigation";
import { useCartCount } from "@/hooks/use-cart";
import { useFavoritesCount } from "@/hooks/use-favorite";
import { useHydrated } from "@/hooks/use-hydrated";
import { useScrolled } from "@/hooks/use-scrolled";
import { useUIStore } from "@/store/ui";
import { cn } from "@/lib/utils";
import { CountBadge, IconButton } from "@/components/ui/icon-button";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { SearchDialog } from "./search-dialog";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const scrolled = useScrolled(40);
  const hydrated = useHydrated();
  const cartCount = useCartCount();
  const favCount = useFavoritesCount();
  const openCart = useUIStore((s) => s.openCart);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Close overlays on route change.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing UI to navigation
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Transparent over the home hero until the user scrolls.
  const transparent = isHome && !scrolled;

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,color,border-color,box-shadow] duration-500",
          transparent
            ? "border-b border-transparent bg-transparent text-paper"
            : "border-b border-line bg-paper/90 text-ink backdrop-blur-md",
          isHome && "-mb-[var(--header-h)]",
        )}
        style={{ "--header-h": "4.5rem" } as React.CSSProperties}
      >
        <div className="container-page grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="flex items-center gap-1">
            <IconButton
              label="Open menu"
              onClick={() => setMenuOpen(true)}
              className="-ml-2 lg:hidden hover:bg-current/10"
            >
              <Menu className="size-5" strokeWidth={1.5} />
            </IconButton>
            <nav aria-label="Main" className="hidden lg:block">
              <ul className="flex items-center gap-7">
                {mainNav.slice(0, 4).map((item) => {
                  const active =
                    pathname === item.href.split("?")[0] &&
                    !item.href.includes("?");
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "eyebrow relative py-2 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100",
                          active && "after:scale-x-100",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <Logo tone={transparent ? "light" : "dark"} />

          <div className="flex items-center justify-end gap-0.5">
            <IconButton
              label="Search"
              onClick={() => setSearchOpen(true)}
              className="hover:bg-current/10"
            >
              <Search className="size-5" strokeWidth={1.5} />
            </IconButton>
            <Link
              href="/favorites"
              aria-label={`Favourites${hydrated && favCount ? ` (${favCount})` : ""}`}
              className="relative hidden size-10 items-center justify-center rounded-full transition-colors hover:bg-current/10 sm:inline-flex"
            >
              <Heart className="size-5" strokeWidth={1.5} />
              {hydrated && <CountBadge count={favCount} />}
            </Link>
            <IconButton
              label={`Shopping bag${hydrated && cartCount ? ` (${cartCount} items)` : ""}`}
              onClick={openCart}
              className="hover:bg-current/10"
            >
              <ShoppingBag className="size-5" strokeWidth={1.5} />
              {hydrated && <CountBadge count={cartCount} />}
            </IconButton>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
