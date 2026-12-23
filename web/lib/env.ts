import "server-only";

import { getAddress, isAddress, type Address, type Hex } from "viem";

const PLACEHOLDER = "PASTE_HERE";

/** Reads a variable, treating blanks and the example placeholder as unset. */
export function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value && value !== PLACEHOLDER ? value : undefined;
}

export function requireEnv(name: string): string {
  const value = readEnv(name);
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

/**
 * Reads a whole-number limit. Malformed values throw instead of becoming NaN, because every
 * `count > NaN` comparison is false and would silently disable the limit.
 */
function readLimit(name: string, fallback: number, min: number): number {
  const raw = readEnv(name);
  if (raw === undefined) return fallback;
  if (!/^\d+$/.test(raw) || Number(raw) < min) {
    throw new Error(`${name} must be a whole number of at least ${min}`);
  }
  return Number(raw);
}

export const isSponsorEnabled = () => readEnv("SPONSOR_ENABLED") === "true";
export const maxSponsoredMints = () => readLimit("MAX_SPONSORED_MINTS", 500, 0);
export const maxMintsPerWalletDay = () => readLimit("MAX_MINTS_PER_WALLET_DAY", 3, 1);
export const maxMintsPerIpDay = () => readLimit("MAX_MINTS_PER_IP_DAY", 5, 1);

/** The Base mainnet contract, or undefined when unset or malformed (which means "use testnet"). */
export function mainnetContractAddress(): Address | undefined {
  const value = readEnv("BASE_MAINNET_CONTRACT_ADDRESS");
  return value && isAddress(value) ? getAddress(value) : undefined;
}

export function sepoliaContractAddress(): Address {
  const name = "NEXT_PUBLIC_BASE_SEPOLIA_CONTRACT_ADDRESS";
  const value = requireEnv(name);
  if (!isAddress(value)) throw new Error(`${name} is not a valid address`);
  return getAddress(value);
}

/** The relayer key. The error never includes the value, so it cannot leak into logs. */
export function relayerPrivateKey(): Hex {
  const key = requireEnv("RELAYER_PRIVATE_KEY").replace(/^0x/, "");
  if (!/^[0-9a-fA-F]{64}$/.test(key)) {
    throw new Error("RELAYER_PRIVATE_KEY must be a 32-byte hex string");
  }
  return `0x${key}`;
}
