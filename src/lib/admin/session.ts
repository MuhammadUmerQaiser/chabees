/**
 * Admin session token: "<expiresAtMs>.<base64url HMAC-SHA256>".
 * Uses Web Crypto only, so it runs in proxy.ts and in Server Actions.
 * HMAC verification is constant-time (crypto.subtle.verify).
 */

export const ADMIN_COOKIE = "chabees_admin";
export const ADMIN_SESSION_HOURS = 8;

const encoder = new TextEncoder();

function toBase64Url(bytes: ArrayBuffer): string {
  let bin = "";
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const bin = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    const out = new Uint8Array(new ArrayBuffer(bin.length));
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

/** The signing secret, or null when the admin isn't configured. */
export function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

function hmacKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

const payload = (expires: number) => encoder.encode(`admin:${expires}`);

export async function createSessionToken(secret: string): Promise<string> {
  const expires = Date.now() + ADMIN_SESSION_HOURS * 60 * 60 * 1000;
  const sig = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(secret),
    payload(expires),
  );
  return `${expires}.${toBase64Url(sig)}`;
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string | null,
): Promise<boolean> {
  if (!token || !secret || token.length > 200) return false;
  const [exp, sig] = token.split(".");
  const expires = Number(exp);
  if (!Number.isSafeInteger(expires) || expires < Date.now() || !sig) {
    return false;
  }
  const signature = fromBase64Url(sig);
  if (!signature) return false;
  return crypto.subtle.verify(
    "HMAC",
    await hmacKey(secret),
    signature,
    payload(expires),
  );
}
