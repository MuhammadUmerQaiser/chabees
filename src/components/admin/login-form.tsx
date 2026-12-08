"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { login, type LoginState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/field";

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<LoginState, FormData>(
    login,
    {},
  );

  return (
    <form
      action={action}
      className="flex flex-col gap-5 border border-line bg-paper p-6 shadow-sm sm:p-8"
    >
      <input type="hidden" name="next" value={params.get("next") ?? ""} />
      <InputField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        maxLength={200}
        error={state.error}
      />
      <Button type="submit" fullWidth disabled={pending}>
        <LockKeyhole className="size-4" aria-hidden />
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-center text-xs text-muted">
        Restricted area. Sessions expire after 8 hours.
      </p>
    </form>
  );
}
