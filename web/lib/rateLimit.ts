import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import type { Address } from "viem";

import { maxMintsPerIpDay, maxMintsPerWalletDay } from "./env";
import { getRedis } from "./redis";

export type LimitScope = "wallet" | "ip";

function createLimiter(scope: LimitScope, limit: number): Ratelimit {
  return new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(limit, "24 h"),
    prefix: `ratelimit:mint:${scope}`,
    // By default the library lets requests through when Redis takes over 5 seconds. Fail closed.
    timeout: 0,
    // The in-memory cache blocks until the window ends, even once the sliding limit has recovered.
    ephemeralCache: false,
  });
}

/** Counts one mint attempt and returns the limit it exceeded, or null when allowed. */
export async function checkMintLimits(
  address: Address,
  ip: string | undefined,
): Promise<LimitScope | null> {
  const wallet = await createLimiter("wallet", maxMintsPerWalletDay()).limit(address.toLowerCase());
  if (!wallet.success) return "wallet";

  // Requests without an IP share one bucket, so a missing header cannot bypass the limit.
  const byIp = await createLimiter("ip", maxMintsPerIpDay()).limit(ip ?? "unknown");
  return byIp.success ? null : "ip";
}
