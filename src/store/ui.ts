"use client";

import { create } from "zustand";

type ToastTone = "default" | "success" | "error";

export interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
  action?: { label: string; href: string };
}

interface UIState {
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;

  toasts: Toast[];
  toast: (
    message: string,
    opts?: { tone?: ToastTone; action?: Toast["action"] },
  ) => void;
  dismissToast: (id: number) => void;
}

let toastId = 0;

/** Transient (non-persisted) UI state shared across the app. */
export const useUIStore = create<UIState>()((set, get) => ({
  cartOpen: false,
  openCart: () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),

  toasts: [],
  toast: (message, opts) => {
    const id = ++toastId;
    set((s) => ({
      toasts: [
        ...s.toasts.slice(-2),
        { id, message, tone: opts?.tone ?? "default", action: opts?.action },
      ],
    }));
    setTimeout(() => get().dismissToast(id), 3500);
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
