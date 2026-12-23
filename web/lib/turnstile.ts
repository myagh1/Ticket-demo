import "server-only";

import { requireEnv } from "./env";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Verifies a Turnstile token. Network failures throw, so callers never treat them as a pass. */
export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  const body = new URLSearchParams({ secret: requireEnv("TURNSTILE_SECRET_KEY"), response: token });
  if (ip) body.set("remoteip", ip);

  const response = await fetch(VERIFY_URL, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return false;

  const result: { success?: boolean } = await response.json();
  return result.success === true;
}
