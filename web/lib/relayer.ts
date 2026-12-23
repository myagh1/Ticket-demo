import "server-only";

import {
  BaseError,
  ContractFunctionRevertedError,
  createPublicClient,
  createWalletClient,
  http,
  HttpRequestError,
  NonceTooLowError,
  TimeoutError,
  type Address,
  type Hash,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { base, baseSepolia } from "viem/chains";

import { relayerPrivateKey, requireEnv } from "./env";
import type { MintTarget, NetworkName } from "./sponsorship";
import { ticketPassAbi } from "./ticketPassAbi";

const RECEIPT_TIMEOUT_MS = 40_000;
const MAX_SEND_ATTEMPTS = 3;

const NETWORKS = {
  base: { chain: base, rpcEnv: "BASE_MAINNET_RPC_URL", explorer: "https://basescan.org" },
  "base-sepolia": {
    chain: baseSepolia,
    rpcEnv: "BASE_SEPOLIA_RPC_URL",
    explorer: "https://sepolia.basescan.org",
  },
} as const;

export type MintResult =
  | { status: "confirmed" | "reverted" | "pending"; txHash: Hash }
  /** `mayHaveSpentGas` is true when the transaction could have reached the network. */
  | { status: "failed"; reason: "sold-out" | "error"; mayHaveSpentGas: boolean };

export const explorerTxUrl = (network: NetworkName, txHash: Hash) =>
  `${NETWORKS[network].explorer}/tx/${txHash}`;

/** Mints one ticket from the relayer wallet and waits for the receipt. */
export async function mintTicket(
  target: MintTarget,
  to: Address,
  eventId: number,
): Promise<MintResult> {
  let clients: ReturnType<typeof createClients>;
  let request;

  try {
    clients = createClients(target.network);
    // Simulating first catches reverts (sold out, paused, missing role) without paying gas.
    ({ request } = await clients.publicClient.simulateContract({
      account: clients.account,
      address: target.contractAddress,
      abi: ticketPassAbi,
      functionName: "mintTo",
      args: [to, BigInt(eventId), 1n],
    }));
  } catch (error) {
    logError("Mint simulation failed", error);
    const reason = revertName(error) === "MaxSupplyExceeded" ? "sold-out" : "error";
    return { status: "failed", reason, mayHaveSpentGas: false };
  }

  const { publicClient, walletClient } = clients;
  let txHash: Hash | undefined;

  for (let attempt = 1; txHash === undefined; attempt++) {
    try {
      txHash = await walletClient.writeContract(request);
    } catch (error) {
      if (isNonceConflict(error) && attempt < MAX_SEND_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 400));
        continue;
      }
      logError("Mint transaction failed to send", error);
      return { status: "failed", reason: "error", mayHaveSpentGas: !wasRejected(error) };
    }
  }

  try {
    const receipt = await publicClient.waitForTransactionReceipt({
      hash: txHash,
      timeout: RECEIPT_TIMEOUT_MS,
    });
    return { status: receipt.status === "success" ? "confirmed" : "reverted", txHash };
  } catch (error) {
    logError("Mint receipt not available yet", error);
    return { status: "pending", txHash };
  }
}

function createClients(network: NetworkName) {
  const { chain, rpcEnv } = NETWORKS[network];
  const rpcUrl = requireEnv(rpcEnv);
  const account = privateKeyToAccount(relayerPrivateKey());

  return {
    account,
    publicClient: createPublicClient({ chain, transport: http(rpcUrl) }),
    // No transport retries: resending after a timeout would hide whether the first send worked.
    walletClient: createWalletClient({ account, chain, transport: http(rpcUrl, { retryCount: 0 }) }),
  };
}

/** Another mint took the same relayer account nonce first, so this one was never accepted. */
function isNonceConflict(error: unknown): boolean {
  if (!(error instanceof BaseError)) return false;
  if (error.walk((cause) => cause instanceof NonceTooLowError)) return true;
  return /nonce too low|replacement transaction underpriced|already known/i.test(error.message);
}

/** True when the RPC node answered with an error, as opposed to the outcome being unknown. */
function wasRejected(error: unknown): boolean {
  if (!(error instanceof BaseError)) return false;
  return !error.walk(
    (cause) => cause instanceof TimeoutError || cause instanceof HttpRequestError,
  );
}

function revertName(error: unknown): string | undefined {
  if (!(error instanceof BaseError)) return undefined;
  const revert = error.walk((cause) => cause instanceof ContractFunctionRevertedError);
  return revert instanceof ContractFunctionRevertedError ? revert.data?.errorName : undefined;
}

/** Logs a short summary only: full viem errors include the RPC URL, which may hold an API key. */
function logError(context: string, error: unknown) {
  const summary =
    error instanceof BaseError ? error.shortMessage : error instanceof Error ? error.message : "";
  console.error(`${context}: ${summary}`);
}
