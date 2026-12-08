"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import { logout } from "@/app/admin/actions";
import { useAdminStoreLoader } from "@/hooks/use-admin-hydrated";
import { Drawer } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { AdminNav } from "./admin-nav";

function Brand() {
  return (
    <Link href="/admin" className="block">
      <span className="font-display text-2xl font-semibold tracking-[0.3em]">
        CHABEES
      </span>
      <span className="eyebrow mt-1 block text-gold-light">Admin</span>
    </Link>
  );
}

function SidebarFooter() {
  return (
    <div className="flex flex-col gap-1 border-t border-paper/10 pt-4">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 px-3 py-2.5 text-sm text-paper/60 transition-colors hover:text-paper"
      >
        <ExternalLink className="size-4" aria-hidden /> View store
      </a>
      <form action={logout}>
        <button
          type="submit"
          className="flex w-full items-center gap-3 px-3 py-2.5 text-sm text-paper/60 transition-colors hover:text-paper"
        >
          <LogOut className="size-4" aria-hidden /> Sign out
        </button>
      </form>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  useAdminStoreLoader();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-dvh bg-bone">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-8 bg-ink px-4 py-7 text-paper lg:flex">
        <div className="px-3">
          <Brand />
        </div>
        <div className="flex-1 overflow-y-auto">
          <AdminNav />
        </div>
        <SidebarFooter />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between bg-ink px-4 py-3 text-paper lg:hidden">
          <Brand />
          <IconButton
            label="Open admin menu"
            onClick={() => setMenuOpen(true)}
            className="hover:bg-paper/10"
          >
            <Menu className="size-5" />
          </IconButton>
        </header>
        <Drawer
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          title="Admin menu"
          side="left"
        >
          <div className="flex min-h-full flex-col gap-6 bg-ink p-4 text-paper">
            <AdminNav onNavigate={() => setMenuOpen(false)} />
            <div className="mt-auto">
              <SidebarFooter />
            </div>
          </div>
        </Drawer>

        <main id="main" className="flex-1 px-4 py-8 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
