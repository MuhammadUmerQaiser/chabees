"use client";

import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { Check, X } from "lucide-react";
import { useUIStore } from "@/store/ui";
import { cn } from "@/lib/utils";

export function Toaster() {
  const toasts = useUIStore((s) => s.toasts);
  const dismiss = useUIStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-60 flex flex-col items-center gap-2 px-4 sm:right-6 sm:bottom-6 sm:left-auto sm:items-end"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <m.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.2 } }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            role="status"
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-center gap-3 bg-ink px-4 py-3 text-sm text-paper shadow-2xl shadow-ink/20",
              t.tone === "error" && "bg-danger",
            )}
          >
            {t.tone !== "error" && (
              <Check className="size-4 shrink-0 text-gold-light" aria-hidden />
            )}
            <span className="flex-1">{t.message}</span>
            {t.action && (
              <Link
                href={t.action.href}
                onClick={() => dismiss(t.id)}
                className="text-[0.65rem] font-bold tracking-[0.2em] text-gold-light uppercase hover:text-paper"
              >
                {t.action.label}
              </Link>
            )}
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="opacity-60 hover:opacity-100"
            >
              <X className="size-4" />
            </button>
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
