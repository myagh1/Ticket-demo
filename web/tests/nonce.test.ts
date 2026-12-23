import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/nonce/route";

import { redis, useTestEnvironment } from "./setup";

vi.mock("@/lib/redis", () => ({ getRedis: () => redis }));

const { address } = privateKeyToAccount(generatePrivateKey());
const get = (query: string) => GET(new Request(`http://localhost/api/nonce${query}`));

describe("GET /api/nonce", () => {
  useTestEnvironment();

  it.each(["", "?address=", "?address=0x123", "?address=vitalik.eth"])(
    "rejects an invalid address (%s)",
    async (query) => {
      expect((await get(query)).status).toBe(400);
    },
  );

  it("returns a unique nonce and a readable message", async () => {
    const first = await (await get(`?address=${address}`)).json();
    const second = await (await get(`?address=${address}`)).json();

    expect(first.nonce).toMatch(/^[0-9a-f]{32}$/);
    expect(first.nonce).not.toBe(second.nonce);
    expect(first.message).toContain("free on-chain demo ticket");
    expect(first.message).toContain("zero gas");
    expect(first.message).toContain(address);
    expect(first.message).toContain(first.nonce);
  });

  it("binds the nonce to the lowercase address for 5 minutes", async () => {
    const { nonce } = await (await get(`?address=${address}`)).json();
    const key = `nonce:${address.toLowerCase()}:${nonce}`;

    expect(await redis.get(key)).not.toBeNull();
    vi.setSystemTime(Date.now() + 5 * 60 * 1000);
    expect(await redis.get(key)).toBeNull();
  });
});
