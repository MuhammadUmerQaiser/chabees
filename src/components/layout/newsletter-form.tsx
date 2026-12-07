"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

const emailSchema = z.email().max(120);

/**
 * Static for now: validates and shows a confirmation.
 * TODO(backend): POST to a newsletter provider in onSubmit.
 */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  if (state === "done") {
    return (
      <p
        role="status"
        className="flex animate-fade-in items-center gap-2 text-sm text-gold-light"
      >
        <Check className="size-4" /> You&apos;re on the list. Thank you!
      </p>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setState(
          emailSchema.safeParse(email.trim()).success ? "done" : "error",
        );
      }}
      className="flex flex-col gap-2"
    >
      <div className="flex border-b border-paper/30 focus-within:border-gold-light">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="Your email"
          value={email}
          maxLength={120}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          aria-invalid={state === "error" || undefined}
          className="w-full bg-transparent py-3 text-sm text-paper outline-none placeholder:text-paper/40"
        />
        <button
          type="submit"
          aria-label="Subscribe"
          className="px-2 text-paper/70 transition-colors hover:text-gold-light"
        >
          <ArrowRight className="size-5" />
        </button>
      </div>
      {state === "error" && (
        <p role="alert" className="text-xs text-red-300">
          Please enter a valid email address.
        </p>
      )}
    </form>
  );
}
