"use client";

import { Check, Copy, Landmark, Smartphone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { cn } from "@/lib/utils";

export function CopyRow({
  label,
  value,
  copyValue,
}: {
  label: string;
  value: string;
  copyValue?: string;
}) {
  const { copied, copy } = useCopyToClipboard();
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <dt className="text-[0.65rem] font-bold tracking-[0.16em] text-muted uppercase">
          {label}
        </dt>
        <dd className="font-semibold break-words tabular-nums">{value}</dd>
      </div>
      <button
        type="button"
        onClick={() => copy(copyValue ?? value.replace(/\s/g, ""))}
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
        className={cn(
          "flex h-8 shrink-0 items-center gap-1.5 border px-2.5 text-[0.65rem] font-bold tracking-[0.14em] uppercase transition-colors",
          copied
            ? "border-success bg-success text-paper"
            : "border-line hover:border-ink",
        )}
      >
        {copied ? (
          <Check className="size-3.5" />
        ) : (
          <Copy className="size-3.5" />
        )}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

/** Bank / wallet accounts from siteConfig with one-tap copy. */
export function BankDetails({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
      {siteConfig.payment.accounts.map((acc) => {
        const Icon = "iban" in acc && acc.iban ? Landmark : Smartphone;
        return (
          <div key={acc.label} className="border border-line bg-paper p-5">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Icon className="size-4 text-gold" aria-hidden /> {acc.label}
            </p>
            <dl className="divide-y divide-line">
              <CopyRow
                label="Bank / wallet"
                value={acc.bankName}
                copyValue={acc.bankName}
              />
              <CopyRow
                label="Account title"
                value={acc.accountTitle}
                copyValue={acc.accountTitle}
              />
              <CopyRow label="Account number" value={acc.accountNumber} />
              {"iban" in acc && acc.iban && (
                <CopyRow label="IBAN" value={acc.iban} />
              )}
            </dl>
          </div>
        );
      })}
    </div>
  );
}
