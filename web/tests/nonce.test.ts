import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/nonce/route";

import { redis, useTestEnvironment } from "./setup";

vi.mock("@/lib/redis", () => ({ getRedis: () => redis }));

const { address } = privateKeyToAccount(generatePrivateKey());
const get = (query: string, ip = "203.0.113.1") =>
  GET(new Request(`http://localhost/api/nonce${query}`, { headers: { "x-forwarded-for": ip } }));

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

  describe("per-IP rate limit", () => {
    const request = (ip: string) => get(`?address=${address}`, ip);

    it("allows 20 requests a minute, then returns 429 without touching Redis", async () => {
      const ip = "198.51.100.1";
      for (let i = 0; i < 20; i++) expect((await request(ip)).status).toBe(200);

      const blocked = await request(ip);
      expect(blocked.status).toBe(429);
      expect(await blocked.json()).toMatchObject({ ok: false, code: "RATE_LIMITED" });

      const evalSpy = vi.spyOn(redis, "eval");
      const setSpy = vi.spyOn(redis, "set");
      expect((await request(ip)).status).toBe(429);
      expect(evalSpy).not.toHaveBeenCalled();
      expect(setSpy).not.toHaveBeenCalled();
    });

    it("limits each IP separately and recovers over time", async () => {
      const ip = "198.51.100.2";
      for (let i = 0; i < 20; i++) await request(ip);
      expect((await request(ip)).status).toBe(429);
      expect((await request("198.51.100.3")).status).toBe(200);

      vi.setSystemTime(Date.now() + 2 * 60 * 1000);
      expect((await request(ip)).status).toBe(200);
    });

    it("fails closed when Redis errors", async () => {
      vi.spyOn(redis, "eval").mockRejectedValue(new Error("redis down"));
      expect((await request("198.51.100.4")).status).toBe(503);
    });
  });
});
