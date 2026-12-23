import { afterEach, beforeEach, vi } from "vitest";

import { FakeRedis } from "./fakeRedis";

export const SEPOLIA_CONTRACT = "0x3e3DD6Ea88cfc92356F23A06f660467CEBc3034f";
export const MAINNET_CONTRACT = "0x1111111111111111111111111111111111111111";
export const COUNTER_KEY = "sponsored-mints:base";

export const redis = new FakeRedis();

/** Resets state and environment before each test. Sponsoring starts enabled with a cap of 500. */
export function useTestEnvironment() {
  beforeEach(() => {
    redis.clear();
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-01-15T12:00:00Z") });
    vi.spyOn(console, "error").mockImplementation(() => {});

    vi.stubEnv("NEXT_PUBLIC_BASE_SEPOLIA_CONTRACT_ADDRESS", SEPOLIA_CONTRACT);
    vi.stubEnv("BASE_MAINNET_CONTRACT_ADDRESS", MAINNET_CONTRACT);
    vi.stubEnv("BASE_SEPOLIA_RPC_URL", "https://sepolia.invalid");
    vi.stubEnv("BASE_MAINNET_RPC_URL", "https://mainnet.invalid");
    vi.stubEnv("SPONSOR_ENABLED", "true");
    vi.stubEnv("MAX_SPONSORED_MINTS", "500");
    vi.stubEnv("MAX_MINTS_PER_WALLET_DAY", "3");
    vi.stubEnv("MAX_MINTS_PER_IP_DAY", "5");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
}
