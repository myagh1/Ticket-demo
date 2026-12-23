import { describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/status/route";

import { COUNTER_KEY, MAINNET_CONTRACT, redis, SEPOLIA_CONTRACT, useTestEnvironment } from "./setup";

vi.mock("@/lib/redis", () => ({ getRedis: () => redis }));
vi.mock("next/server", () => ({ connection: async () => {} }));

const status = async () => (await GET()).json();

describe("GET /api/status", () => {
  useTestEnvironment();

  it("reports Base while sponsored mints remain", async () => {
    await redis.set(COUNTER_KEY, 120);
    expect(await status()).toEqual({
      activeNetwork: "base",
      sponsorEnabled: true,
      sponsoredMintsUsed: 120,
      maxSponsoredMints: 500,
      remainingSponsoredMints: 380,
      contractAddress: MAINNET_CONTRACT,
      contracts: { base: MAINNET_CONTRACT, "base-sepolia": SEPOLIA_CONTRACT },
    });
  });

  it("falls back to Base Sepolia at the cap", async () => {
    await redis.set(COUNTER_KEY, 500);
    expect(await status()).toMatchObject({
      activeNetwork: "base-sepolia",
      remainingSponsoredMints: 0,
      contractAddress: SEPOLIA_CONTRACT,
    });
  });

  it.each([
    ["the kill switch is off", "SPONSOR_ENABLED", "false"],
    ["there is no mainnet contract", "BASE_MAINNET_CONTRACT_ADDRESS", ""],
  ])("falls back to Base Sepolia when %s", async (_case, name, value) => {
    vi.stubEnv(name, value);
    expect(await status()).toMatchObject({
      activeNetwork: "base-sepolia",
      contractAddress: SEPOLIA_CONTRACT,
    });
  });

  it("returns 503 instead of ignoring a malformed cap", async () => {
    vi.stubEnv("MAX_SPONSORED_MINTS", "lots");
    expect((await GET()).status).toBe(503);
  });
});
