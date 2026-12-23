import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import type { Address } from "viem";

import { maxMintsPerIpDay, maxMintsPerWalletDay } from "./env";
import { getRedis } from "./redis";

const MAX_NONCES_PER_IP_MINUTE = 20;

/** IPs over the nonce limit, kept in memory so that blocked requests never reach Redis. */
const blockedNonceIps = new Map<string, number>();

type LimiterOptions = {
  prefix: string;
  limit: number;
  window: "24 h" | "1 m";
  blockedCache?: Map<string, number>;
};

function createLimiter({ prefix, limit, window, blockedCache }: LimiterOptions): Ratelimit {
  return new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(limit, window),
    prefix: `ratelimit:${prefix}`,
    // By default the library lets requests through when Redis takes over 5 seconds. Fail closed.
    timeout: 0,
    // The cache blocks until the window ends, even once the sliding limit has recovered. That is
    // fine for a minute but not for a day, so it is opt-in.
    ephemeralCache: blockedCache ?? false,
  });
}

/** Requests without an IP share one bucket, so a missing header cannot bypass a limit. */
const ipKey = (ip: string | undefined) => ip ?? "unknown";

/** Counts one nonce request and returns whether it is allowed. */
export async function checkNonceLimit(ip: string | undefined): Promise<boolean> {
  const limiter = createLimiter({
    prefix: "nonce:ip",
    limit: MAX_NONCES_PER_IP_MINUTE,
    window: "1 m",
    blockedCache: blockedNonceIps,
  });
  return (await limiter.limit(ipKey(ip))).success;
}

/** Counts one mint attempt and returns the limit it exceeded, or null when allowed. */
export async function checkMintLimits(
  address: Address,
  ip: string | undefined,
): Promise<"wallet" | "ip" | null> {
  const walletLimiter = createLimiter({
    prefix: "mint:wallet",
    limit: maxMintsPerWalletDay(),
    window: "24 h",
  });
  if (!(await walletLimiter.limit(address.toLowerCase())).success) return "wallet";

  const ipLimiter = createLimiter({ prefix: "mint:ip", limit: maxMintsPerIpDay(), window: "24 h" });
  return (await ipLimiter.limit(ipKey(ip))).success ? null : "ip";
}
