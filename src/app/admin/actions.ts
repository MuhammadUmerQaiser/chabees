"use server";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_HOURS,
  createSessionToken,
  getSessionSecret,
} from "@/lib/admin/session";

export interface LoginState {
  error?: string;
}

const loginSchema = z.object({
  password: z.string().min(1, "Enter the admin password").max(200),
  next: z.string().max(200).optional(),
});

// Best-effort brute-force protection. On serverless each instance keeps its
// own counter — a backend should move this to a shared store (e.g. Redis).
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function isLocked(ip: string): boolean {
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < Date.now()) return false;
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(ip: string) {
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < Date.now()) {
    attempts.set(ip, { count: 1, resetAt: Date.now() + WINDOW_MS });
  } else {
    entry.count++;
  }
}

/** Constant-time comparison (compares fixed-length HMAC digests). */
function passwordMatches(input: string, expected: string, secret: string) {
  const a = createHmac("sha256", secret).update(input).digest();
  const b = createHmac("sha256", secret).update(expected).digest();
  return timingSafeEqual(a, b);
}

/** Only allow redirects back into the admin panel. */
function safeNext(next: string | undefined): string {
  return next && /^\/admin(\/[\w\-/]*)?$/.test(next) && next !== "/admin/login"
    ? next
    : "/admin";
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const secret = getSessionSecret();
  const expected = process.env.ADMIN_PASSWORD;
  if (!secret || !expected || expected.length < 10) {
    return {
      error:
        "Admin login isn't configured yet. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET.",
    };
  }

  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  if (isLocked(ip)) {
    return { error: "Too many attempts. Please try again in 15 minutes." };
  }

  const parsed = loginSchema.safeParse({
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (!passwordMatches(parsed.data.password, expected, secret)) {
    recordFailure(ip);
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return { error: "Incorrect password." };
  }

  attempts.delete(ip);
  (await cookies()).set(ADMIN_COOKIE, await createSessionToken(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_HOURS * 60 * 60,
  });
  redirect(safeNext(parsed.data.next));
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
