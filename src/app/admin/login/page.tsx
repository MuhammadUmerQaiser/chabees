import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <main
      id="main"
      className="flex min-h-dvh items-center justify-center bg-bone px-5 py-16"
    >
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-display text-3xl font-semibold tracking-[0.32em]">
            CHABEES
          </p>
          <p className="eyebrow mt-2 text-gold">Admin panel</p>
        </div>
        <Suspense fallback={<Skeleton className="h-64" />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
