import type { Metadata } from "next";
import { Eye, Power } from "lucide-react";
import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { AdminPreferences } from "@/components/admin/settings-panel";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  // Read at build time — after changing it on Vercel, redeploy.
  const maintenance = process.env.MAINTENANCE_MODE === "on";

  return (
    <>
      <AdminPageHeader title="Settings" />
      <div className="flex flex-col gap-6">
        <Panel
          title="Maintenance mode"
          actions={
            <Badge tone={maintenance ? "gold" : "outline"}>
              {maintenance ? "On — store hidden" : "Off — store live"}
            </Badge>
          }
        >
          <div className="flex flex-col gap-4 text-sm leading-relaxed">
            <p className="text-muted">
              When on, shoppers see a &ldquo;We&apos;ll be right back&rdquo;
              page. You stay signed in here and can still browse the store to
              check things.
            </p>
            <ol className="flex list-decimal flex-col gap-1.5 pl-5">
              <li>
                Vercel → your project → <strong>Settings → Environment Variables</strong>
              </li>
              <li>
                Set <code className="bg-bone px-1.5 py-0.5">MAINTENANCE_MODE</code>{" "}
                to <code className="bg-bone px-1.5 py-0.5">on</code> (or{" "}
                <code className="bg-bone px-1.5 py-0.5">off</code> to reopen)
              </li>
              <li>
                <strong>Deployments → ⋯ → Redeploy</strong> — takes about a
                minute
              </li>
            </ol>
            <p className="flex items-start gap-2 text-xs text-muted">
              <Power className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Once the backend is connected this becomes a one-click switch.
            </p>
            <a
              href="/maintenance"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start text-xs font-semibold text-gold-dark hover:underline"
            >
              <Eye className="size-3.5" aria-hidden /> Preview maintenance page
            </a>
          </div>
        </Panel>
        <AdminPreferences />
      </div>
    </>
  );
}
