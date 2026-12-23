import {
  BaseError,
  ContractFunctionRevertedError,
  encodeErrorResult,
  NonceTooLowError,
  TimeoutError,
  WaitForTransactionReceiptTimeoutError,
} from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { base, baseSepolia } from "viem/chains";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/mint/route";
import { buildClaimMessage } from "@/lib/claimMessage";
import { issueNonce } from "@/lib/nonce";
import { ticketPassAbi } from "@/lib/ticketPassAbi";

import { COUNTER_KEY, MAINNET_CONTRACT, redis, SEPOLIA_CONTRACT, useTestEnvironment } from "./setup";

const chain = vi.hoisted(() => ({
  simulateContract: vi.fn(),
  writeContract: vi.fn(),
  waitForTransactionReceipt: vi.fn(),
  createWalletClient: vi.fn(),
  verifyMessage: vi.fn(),
}));

vi.mock("@/lib/redis", () => ({ getRedis: () => redis }));
vi.mock("viem", async (importOriginal) => ({
  ...(await importOriginal<typeof import("viem")>()),
  createPublicClient: ({ chain: { id } }: { chain: { id: number } }) => ({
    verifyMessage: (input: unknown) => chain.verifyMessage(id, input),
    simulateContract: chain.simulateContract,
    waitForTransactionReceipt: chain.waitForTransactionReceipt,
  }),
  createWalletClient: chain.createWalletClient,
}));

const TX_HASH = `0x${"ab".repeat(32)}`;
const newWallet = () => privateKeyToAccount(generatePrivateKey());
type Wallet = ReturnType<typeof newWallet>;

const fetchMock = vi.fn();

function post(body: unknown, ip = "203.0.113.1") {
  return POST(
    new Request("http://localhost/api/mint", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

async function signedRequest(wallet: Wallet, eventId = 1) {
  const nonce = await issueNonce(wallet.address);
  const signature = await wallet.signMessage({ message: buildClaimMessage(wallet.address, nonce) });
  return { address: wallet.address, eventId, signature, nonce, turnstileToken: "token" };
}

const mint = async (wallet: Wallet, ip?: string) => post(await signedRequest(wallet), ip);

describe("POST /api/mint", () => {
  useTestEnvironment();

  beforeEach(() => {
    vi.stubEnv("RELAYER_PRIVATE_KEY", generatePrivateKey());

    fetchMock.mockReset().mockImplementation(async () => Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);

    chain.simulateContract.mockReset().mockImplementation(async (request) => ({ request }));
    chain.writeContract.mockReset().mockResolvedValue(TX_HASH);
    chain.waitForTransactionReceipt.mockReset().mockResolvedValue({ status: "success" });
    chain.verifyMessage.mockReset().mockResolvedValue(false);
    chain.createWalletClient
      .mockReset()
      .mockImplementation(() => ({ writeContract: chain.writeContract }));
  });

  it("mints one ticket on Base and returns the transaction", async () => {
    const wallet = newWallet();
    const response = await post(await signedRequest(wallet, 2));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      txHash: TX_HASH,
      network: "base",
      explorerUrl: `https://basescan.org/tx/${TX_HASH}`,
      eventId: 2,
      remainingSponsoredMints: 499,
    });
    expect(chain.writeContract).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        address: MAINNET_CONTRACT,
        functionName: "mintTo",
        args: [wallet.address, 2n, 1n],
      }),
    );
    expect(chain.createWalletClient.mock.calls[0][0].chain).toBe(base);
  });

  describe("input validation", () => {
    it.each([
      ["a malformed address", { address: "0x123" }],
      ["a missing address", { address: undefined }],
      ["event 0", { eventId: 0 }],
      ["event 4", { eventId: 4 }],
      ["a fractional event", { eventId: 1.5 }],
      ["an event sent as text", { eventId: "1" }],
      ["a non-hex signature", { signature: "nope" }],
      ["a malformed nonce", { nonce: "abc:*" }],
      ["a missing Turnstile token", { turnstileToken: "" }],
    ])("rejects %s", async (_case, override) => {
      const response = await post({ ...(await signedRequest(newWallet())), ...override });
      expect(response.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
      expect(chain.writeContract).not.toHaveBeenCalled();
    });

    it.each(["not json", "null", "[]"])("rejects the body %s", async (body) => {
      expect((await post(body)).status).toBe(400);
    });
  });

  describe("Turnstile", () => {
    it("sends the token and secret to Cloudflare", async () => {
      await mint(newWallet());
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
      expect(Object.fromEntries(init.body)).toEqual({
        secret: "test-secret",
        response: "token",
        remoteip: "203.0.113.1",
      });
    });

    it("rejects a failed challenge", async () => {
      fetchMock.mockResolvedValue(Response.json({ success: false }));
      const response = await mint(newWallet());
      expect(response.status).toBe(403);
      expect(await response.json()).toMatchObject({ ok: false, code: "TURNSTILE_FAILED" });
      expect(chain.writeContract).not.toHaveBeenCalled();
    });

    it("fails closed when Cloudflare is unreachable", async () => {
      fetchMock.mockRejectedValue(new Error("network down"));
      expect((await mint(newWallet())).status).toBe(503);
      expect(chain.writeContract).not.toHaveBeenCalled();
    });
  });

  describe("signature and nonce", () => {
    it("rejects a signature from another wallet", async () => {
      const request = await signedRequest(newWallet());
      const signature = await newWallet().signMessage({
        message: buildClaimMessage(request.address, request.nonce),
      });
      const response = await post({ ...request, signature });
      expect(response.status).toBe(401);
      expect(await response.json()).toMatchObject({ code: "INVALID_SIGNATURE" });
    });

    it("rejects a signature over a different message", async () => {
      const wallet = newWallet();
      const signature = await wallet.signMessage({ message: "something else" });
      const response = await post({ ...(await signedRequest(wallet)), signature });
      expect(await response.json()).toMatchObject({ code: "INVALID_SIGNATURE" });
    });

    it("rejects a malformed signature", async () => {
      const response = await post({ ...(await signedRequest(newWallet())), signature: "0x1234" });
      expect(response.status).toBe(401);
    });

    it("rejects a replayed request", async () => {
      const request = await signedRequest(newWallet());
      expect((await post(request)).status).toBe(200);

      const replay = await post(request);
      expect(replay.status).toBe(401);
      expect(await replay.json()).toMatchObject({ code: "INVALID_NONCE" });
      expect(chain.writeContract).toHaveBeenCalledTimes(1);
    });

    it("accepts only one of several simultaneous replays", async () => {
      const request = await signedRequest(newWallet());
      const responses = await Promise.all([post(request), post(request), post(request)]);
      expect(responses.map((r) => r.status).sort()).toEqual([200, 401, 401]);
    });

    it("rejects an expired nonce", async () => {
      const request = await signedRequest(newWallet());
      vi.setSystemTime(Date.now() + 5 * 60 * 1000 + 1);
      expect((await post(request)).status).toBe(401);
    });

    it("rejects a nonce issued to another wallet", async () => {
      const request = await signedRequest(newWallet());
      const { nonce } = await signedRequest(newWallet());
      expect((await post({ ...request, nonce })).status).toBe(401);
    });
  });

  describe("smart wallet signatures", () => {
    // Longer than an ordinary 65-byte signature, like a passkey wallet's.
    const signature = `0x${"cd".repeat(200)}` as const;
    const smartRequest = async () => ({ ...(await signedRequest(newWallet())), signature });

    it("accepts a signature that Base verifies", async () => {
      chain.verifyMessage.mockResolvedValue(true);
      const request = await smartRequest();

      expect((await post(request)).status).toBe(200);
      expect(chain.verifyMessage).toHaveBeenCalledExactlyOnceWith(base.id, {
        address: request.address,
        message: buildClaimMessage(request.address, request.nonce),
        signature,
      });
    });

    it("accepts a signature made while the wallet was on Base Sepolia", async () => {
      chain.verifyMessage.mockImplementation(async (id) => id === baseSepolia.id);
      expect((await post(await smartRequest())).status).toBe(200);
    });

    it("rejects a signature that neither chain verifies", async () => {
      expect((await post(await smartRequest())).status).toBe(401);
      expect(chain.writeContract).not.toHaveBeenCalled();
    });

    it("fails closed when the RPC is unreachable", async () => {
      chain.verifyMessage.mockRejectedValue(new Error("rpc down"));
      expect((await post(await smartRequest())).status).toBe(503);
      expect(chain.writeContract).not.toHaveBeenCalled();
    });

    it("checks ordinary wallets without any RPC call", async () => {
      expect((await mint(newWallet())).status).toBe(200);
      expect(chain.verifyMessage).not.toHaveBeenCalled();
    });
  });

  describe("24-hour rate limits", () => {
    it("limits each wallet, even across IPs", async () => {
      const wallet = newWallet();
      for (let i = 0; i < 3; i++) expect((await mint(wallet, `198.51.100.${i}`)).status).toBe(200);

      const response = await mint(wallet, "198.51.100.9");
      expect(response.status).toBe(429);
      expect((await response.json()).error).toContain("This wallet has reached");
      expect(chain.writeContract).toHaveBeenCalledTimes(3);
    });

    it("limits each IP, even across wallets", async () => {
      for (let i = 0; i < 5; i++) expect((await mint(newWallet())).status).toBe(200);

      const response = await mint(newWallet());
      expect(response.status).toBe(429);
      expect((await response.json()).error).toContain("Your network has reached");
      expect((await mint(newWallet(), "198.51.100.1")).status).toBe(200);
    });

    it("lets a wallet mint again later, with no permanent lock", async () => {
      const wallet = newWallet();
      for (let i = 0; i < 3; i++) await mint(wallet);
      expect((await mint(wallet)).status).toBe(429);

      vi.setSystemTime(Date.now() + 24 * 60 * 60 * 1000);
      expect((await mint(wallet)).status).toBe(200);
    });

    it("fails closed when Redis errors", async () => {
      vi.spyOn(redis, "eval").mockRejectedValue(new Error("redis down"));
      expect((await mint(newWallet())).status).toBe(503);
      expect(chain.writeContract).not.toHaveBeenCalled();
    });
  });

  describe("network selection", () => {
    const expectSepolia = async (response: Response, remainingSponsoredMints: number) => {
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        network: "base-sepolia",
        explorerUrl: `https://sepolia.basescan.org/tx/${TX_HASH}`,
        remainingSponsoredMints,
      });
      expect(chain.writeContract.mock.lastCall?.[0].address).toBe(SEPOLIA_CONTRACT);
      expect(chain.createWalletClient.mock.lastCall?.[0].chain).toBe(baseSepolia);
    };

    it("falls back to Base Sepolia once the global cap is reached", async () => {
      await redis.set(COUNTER_KEY, 499);
      expect(await (await mint(newWallet())).json()).toMatchObject({
        network: "base",
        remainingSponsoredMints: 0,
      });

      await expectSepolia(await mint(newWallet()), 0);
      expect(await redis.get(COUNTER_KEY)).toBe(500);
    });

    it("never exceeds the cap under concurrent requests", async () => {
      await redis.set(COUNTER_KEY, 498);
      const responses = await Promise.all(
        Array.from({ length: 5 }, (_, i) => mint(newWallet(), `198.51.100.${i}`)),
      );
      const networks = await Promise.all(responses.map(async (r) => (await r.json()).network));
      expect(networks.filter((network) => network === "base")).toHaveLength(2);
      expect(await redis.get(COUNTER_KEY)).toBe(500);
    });

    it.each(["false", "", "TRUE", "1"])(
      "uses Base Sepolia when SPONSOR_ENABLED is %j",
      async (value) => {
        vi.stubEnv("SPONSOR_ENABLED", value);
        await expectSepolia(await mint(newWallet()), 500);
        expect(await redis.get(COUNTER_KEY)).toBeNull();
      },
    );

    it("uses Base Sepolia when there is no mainnet contract", async () => {
      vi.stubEnv("BASE_MAINNET_CONTRACT_ADDRESS", "");
      await expectSepolia(await mint(newWallet()), 500);
    });
  });

  describe("failed mints", () => {
    it("reports a sold-out event and returns the sponsored slot", async () => {
      const data = encodeErrorResult({
        abi: ticketPassAbi,
        errorName: "MaxSupplyExceeded",
        args: [1n, 1n, 0n],
      });
      const cause = new ContractFunctionRevertedError({
        abi: ticketPassAbi,
        data,
        functionName: "mintTo",
      });
      chain.simulateContract.mockRejectedValue(new BaseError("reverted", { cause }));

      const response = await mint(newWallet());
      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({ code: "SOLD_OUT" });
      expect(await redis.get(COUNTER_KEY)).toBe(0);
    });

    it("keeps the slot when a send times out, since it may have gone through", async () => {
      const cause = new TimeoutError({ body: {}, url: "https://mainnet.invalid" });
      chain.writeContract.mockRejectedValue(new BaseError("timed out", { cause }));
      expect((await mint(newWallet())).status).toBe(502);
      expect(chain.writeContract).toHaveBeenCalledTimes(1);
      expect(await redis.get(COUNTER_KEY)).toBe(1);
    });

    it("retries when another mint used the same relayer nonce", async () => {
      const cause = new NonceTooLowError();
      chain.writeContract.mockRejectedValueOnce(new BaseError("rejected", { cause }));
      expect((await mint(newWallet())).status).toBe(200);
      expect(chain.writeContract).toHaveBeenCalledTimes(2);
    });

    it("returns the hash when confirmation is slow", async () => {
      chain.waitForTransactionReceipt.mockRejectedValue(
        new WaitForTransactionReceiptTimeoutError({ hash: TX_HASH as `0x${string}` }),
      );
      const response = await mint(newWallet());
      expect(response.status).toBe(504);
      expect(await response.json()).toMatchObject({ code: "MINT_PENDING", txHash: TX_HASH });
    });

    it("does not report success for a reverted transaction", async () => {
      chain.waitForTransactionReceipt.mockResolvedValue({ status: "reverted" });
      const response = await mint(newWallet());
      expect(response.status).toBe(502);
      expect(await response.json()).toMatchObject({ ok: false, code: "MINT_REVERTED" });
      expect(await redis.get(COUNTER_KEY)).toBe(1);
    });

    it("never logs a malformed relayer key", async () => {
      vi.stubEnv("RELAYER_PRIVATE_KEY", "super-secret-value");
      expect((await mint(newWallet())).status).toBe(502);
      expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("super-secret");
      expect(await redis.get(COUNTER_KEY)).toBe(0);
    });
  });
});
