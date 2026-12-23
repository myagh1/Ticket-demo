import "server-only";

import { randomBytes } from "node:crypto";

import type { Address } from "viem";

import { getRedis } from "./redis";

const NONCE_TTL_SECONDS = 5 * 60;

export const NONCE_PATTERN = /^[0-9a-f]{32}$/;

const nonceKey = (address: Address, nonce: string) => `nonce:${address.toLowerCase()}:${nonce}`;

export async function issueNonce(address: Address): Promise<string> {
  const nonce = randomBytes(16).toString("hex");
  await getRedis().set(nonceKey(address, nonce), "1", { ex: NONCE_TTL_SECONDS });
  return nonce;
}

/** Atomically checks and deletes a nonce, so only one request can ever use it. */
export async function consumeNonce(address: Address, nonce: string): Promise<boolean> {
  return (await getRedis().getdel(nonceKey(address, nonce))) !== null;
}
