"use client";

import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { attributeValueSchema } from "@/lib/admin/schemas";
import { useAdminHydrated } from "@/hooks/use-admin-hydrated";
import { useAdminStore } from "@/store/admin";
import { useUIStore } from "@/store/ui";
import { ATTRIBUTE_KINDS, type AttributeKind } from "@/types";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/misc";
import { Panel, StaticModeNotice } from "./admin-ui";

const LABELS: Record<AttributeKind, { title: string; placeholder: string }> = {
  embroidery: { title: "Embroidery", placeholder: "e.g. Zardozi" },
  fabric: { title: "Fabric", placeholder: "e.g. 100% cotton jersey" },
  fit: { title: "Fit", placeholder: "e.g. Boxy" },
};

export function AttributesManager() {
  const hydrated = useAdminHydrated();
  if (!hydrated) return <Skeleton className="h-96" />;
  return (
    <>
      <StaticModeNotice />
      <div className="grid gap-6 lg:grid-cols-3">
        {ATTRIBUTE_KINDS.map((kind) => (
          <AttributePanel key={kind} kind={kind} />
        ))}
      </div>
    </>
  );
}

function AttributePanel({ kind }: { kind: AttributeKind }) {
  const values = useAdminStore((s) => s.attributes[kind]);
  const products = useAdminStore((s) => s.products);
  const addAttribute = useAdminStore((s) => s.addAttribute);
  const removeAttribute = useAdminStore((s) => s.removeAttribute);
  const toast = useUIStore((s) => s.toast);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();
  const { title, placeholder } = LABELS[kind];

  const usage = (value: string) =>
    products.filter((p) => p[kind] === value).length;

  function onAdd(e: FormEvent) {
    e.preventDefault();
    const parsed = attributeValueSchema.safeParse(draft);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message);
    if (values.some((v) => v.toLowerCase() === parsed.data.toLowerCase())) {
      return setError("Already in the list");
    }
    addAttribute(kind, parsed.data);
    setDraft("");
    setError(undefined);
    toast(`Added “${parsed.data}”`, { tone: "success" });
  }

  return (
    <Panel title={`${title} · ${values.length}`}>
      <form onSubmit={onAdd} noValidate className="mb-5 flex items-start gap-2">
        <InputField
          label={`New ${title.toLowerCase()} option`}
          containerClassName="flex-1"
          value={draft}
          maxLength={60}
          placeholder={placeholder}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(undefined);
          }}
          error={error}
        />
        <Button type="submit" size="md" className="mt-[1.6rem] px-4" aria-label={`Add ${title.toLowerCase()} option`}>
          <Plus className="size-4" aria-hidden />
        </Button>
      </form>
      {values.length === 0 ? (
        <p className="text-sm text-muted">No options yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {values.map((v) => {
            const used = usage(v);
            return (
              <li key={v} className="flex items-center gap-3 py-2 text-sm">
                <span className="min-w-0 flex-1 break-words">{v}</span>
                {used > 0 && (
                  <span className="shrink-0 text-xs text-muted">
                    {used} product{used === 1 ? "" : "s"}
                  </span>
                )}
                <button
                  type="button"
                  aria-label={`Remove ${v}`}
                  title={used ? "Products keep this value; it's only removed from the dropdown" : "Remove"}
                  onClick={() => removeAttribute(kind, v)}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger/5 hover:text-danger"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
