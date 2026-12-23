import "server-only";

import { Redis } from "@upstash/redis";

import { requireEnv } from "./env";

let client: Redis | undefined;

/** Shared Upstash client, created on first use so builds do not need credentials. */
export function getRedis(): Redis {
  client ??= new Redis({
    url: requireEnv("UPSTASH_REDIS_REST_URL"),
    token: requireEnv("UPSTASH_REDIS_REST_TOKEN"),
  });
  return client;
}
