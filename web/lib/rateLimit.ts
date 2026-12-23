import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import type { Address } from "viem";

import { maxMintsPerIpDay, maxMintsPerWalletDay } from "./env";
import { getRedis } from "./redis";

function createLimiter(prefix: string, limit: number): Ratelimit {
  return new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(limit, "24 h"),
    prefix: `ratelimit:${prefix}`,
    // By default the library lets requests through when Redis takes over 5 seconds. Fail closed.
    timeout: 0,
    // The cache would block until the window ends, even once the sliding limit has recovered.
    ephemeralCache: false,
  });
}

/** Requests without an IP share one bucket, so a missing header cannot bypass a limit. */
const ipKey = (ip: string | undefined) => ip ?? "unknown";

/** Counts one mint attempt and returns the limit it exceeded, or null when allowed. */
export async function checkMintLimits(
  address: Address,
  ip: string | undefined,
): Promise<"wallet" | "ip" | null> {
  const walletLimiter = createLimiter("mint:wallet", maxMintsPerWalletDay());
  if (!(await walletLimiter.limit(address.toLowerCase())).success) return "wallet";

  const ipLimiter = createLimiter("mint:ip", maxMintsPerIpDay());
  return (await ipLimiter.limit(ipKey(ip))).success ? null : "ip";
}
