"use client";

import { RotateCcw } from "lucide-react";
import { useAdminHydrated } from "@/hooks/use-admin-hydrated";
import { useAdminStore } from "@/store/admin";
import { useUIStore } from "@/store/ui";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/misc";
import { Panel } from "./admin-ui";

/** Browser-side admin preferences (static mode). */
export function AdminPreferences() {
  const hydrated = useAdminHydrated();
  const threshold = useAdminStore((s) => s.lowStockThreshold);
  const setThreshold = useAdminStore((s) => s.setLowStockThreshold);
  const resetAll = useAdminStore((s) => s.resetAll);
  const toast = useUIStore((s) => s.toast);

  if (!hydrated) return <Skeleton className="h-64" />;

  return (
    <>
      <Panel title="Inventory alerts">
        <InputField
          key={threshold}
          label="Low-stock warning at"
          type="number"
          inputMode="numeric"
          min={0}
          max={999}
          suffix="units"
          defaultValue={threshold}
          containerClassName="max-w-xs"
          onBlur={(e) => {
            setThreshold(Number(e.target.value));
            toast("Saved", { tone: "success" });
          }}
          hint="Sizes at or below this number are flagged on the dashboard."
        />
      </Panel>

      <Panel title="Reset admin data">
        <p className="mb-4 text-sm text-muted">
          Restores products, categories and dropdown options from the live
          catalogue on this browser. Orders are not affected.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (
              !window.confirm(
                "Reset products, categories and options to the live catalogue?",
              )
            )
              return;
            resetAll();
            toast("Admin data reset", { tone: "success" });
          }}
        >
          <RotateCcw className="size-3.5" aria-hidden /> Reset to catalogue
        </Button>
      </Panel>
    </>
  );
}
