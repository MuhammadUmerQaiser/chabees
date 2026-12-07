"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type MouseEvent,
} from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "./icon-button";

/**
 * Shared logic for native <dialog> (Drawer + Modal).
 * Native modal dialogs give us focus trapping, Esc-to-close, inert
 * background and top-layer rendering for free. Animations live in
 * globals.css (dialog.ui-dialog).
 */
function useNativeDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onCloseRef.current();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  // Close when Next.js hides this route with <Activity> (see Next docs:
  // "Preserving UI state") so it isn't open when the user comes back.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  const onBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) onCloseRef.current();
  };

  return { ref, onBackdropClick };
}

interface DialogBaseProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** Visually hide the title but keep it for screen readers. */
  hideTitle?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  hideTitle,
  children,
  footer,
  side = "right",
  className,
}: DialogBaseProps & { side?: "left" | "right" }) {
  const { ref, onBackdropClick } = useNativeDialog(open, onClose);
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      data-side={side}
      onClick={onBackdropClick}
      aria-labelledby={titleId}
      className={cn("ui-dialog ui-drawer", className)}
    >
      <div className="flex h-full w-full flex-col bg-paper text-ink">
        <header className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <h2 id={titleId} className={cn("eyebrow", hideTitle && "sr-only")}>
            {title}
          </h2>
          <IconButton label="Close" onClick={onClose} className="-mr-2">
            <X className="size-5" strokeWidth={1.5} />
          </IconButton>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
        {footer && (
          <footer className="border-t border-line px-5 py-5 sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}

export function Modal({
  open,
  onClose,
  title,
  hideTitle,
  children,
  footer,
  className,
  size = "md",
}: DialogBaseProps & { size?: "md" | "lg" | "full" }) {
  const { ref, onBackdropClick } = useNativeDialog(open, onClose);
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      onClick={onBackdropClick}
      aria-labelledby={titleId}
      className={cn(
        "ui-dialog ui-modal",
        size === "md" && "max-w-lg",
        size === "lg" && "max-w-3xl",
        size === "full" && "h-[90dvh] max-w-6xl",
        className,
      )}
    >
      <div className="flex max-h-[90dvh] w-full flex-col bg-paper text-ink">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <h2
            id={titleId}
            className={cn("font-display text-2xl", hideTitle && "sr-only")}
          >
            {title}
          </h2>
          <IconButton label="Close" onClick={onClose} className="-mr-2 ml-auto">
            <X className="size-5" strokeWidth={1.5} />
          </IconButton>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-6">
          {children}
        </div>
        {footer && (
          <footer className="border-t border-line px-5 py-4 sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}
