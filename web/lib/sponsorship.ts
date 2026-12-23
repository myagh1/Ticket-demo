import "server-only";

import type { Address } from "viem";

import {
  isSponsorEnabled,
  mainnetContractAddress,
  maxSponsoredMints,
  sepoliaContractAddress,
} from "./env";
import { getRedis } from "./redis";

export type NetworkName = "base" | "base-sepolia";

export type MintTarget = {
  network: NetworkName;
  contractAddress: Address;
  remainingSponsoredMints: number;
};

const COUNTER_KEY = "sponsored-mints:base";

async function readUsedMints(max: number): Promise<number> {
  const used = Number((await getRedis().get(COUNTER_KEY)) ?? 0);
  // An over-cap reservation is briefly counted before it is returned.
  return Math.min(used, max);
}

export async function getSponsorshipStatus() {
  const max = maxSponsoredMints();
  const used = await readUsedMints(max);
  const sponsorEnabled = isSponsorEnabled();
  const mainnetAddress = mainnetContractAddress();
  const useMainnet = sponsorEnabled && mainnetAddress !== undefined && used < max;

  const sepoliaAddress = sepoliaContractAddress();

  return {
    activeNetwork: (useMainnet ? "base" : "base-sepolia") as NetworkName,
    sponsorEnabled,
    sponsoredMintsUsed: used,
    maxSponsoredMints: max,
    remainingSponsoredMints: max - used,
    contractAddress: useMainnet ? mainnetAddress : sepoliaAddress,
    // Both deployments, so tickets stay visible after the app falls back to testnet.
    contracts: { base: mainnetAddress ?? null, "base-sepolia": sepoliaAddress },
  };
}

/**
 * Picks the network for one mint, reserving a sponsored slot when mainnet is available.
 * Incrementing before comparing means concurrent requests can never exceed the cap.
 */
export async function reserveMintTarget(): Promise<MintTarget> {
  const max = maxSponsoredMints();
  const mainnetAddress = mainnetContractAddress();

  if (!isSponsorEnabled() || !mainnetAddress) {
    return {
      network: "base-sepolia",
      contractAddress: sepoliaContractAddress(),
      remainingSponsoredMints: max - (await readUsedMints(max)),
    };
  }

  const used = await getRedis().incr(COUNTER_KEY);
  if (used <= max) {
    return {
      network: "base",
      contractAddress: mainnetAddress,
      remainingSponsoredMints: max - used,
    };
  }

  await getRedis().decr(COUNTER_KEY);
  return {
    network: "base-sepolia",
    contractAddress: sepoliaContractAddress(),
    remainingSponsoredMints: 0,
  };
}

/** Returns a reserved slot. Only call this when the mint definitely spent no mainnet gas. */
export async function releaseMintTarget(target: MintTarget): Promise<void> {
  if (target.network === "base") await getRedis().decr(COUNTER_KEY);
}
