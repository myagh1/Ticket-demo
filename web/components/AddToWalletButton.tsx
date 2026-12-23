"use client";

import { Check, Loader2, Wallet } from "lucide-react";
import { useState } from "react";
import { useAccount, useSwitchChain, type Connector } from "wagmi";

import { CopyButton, secondaryButton } from "@/components/ui";
import { useStatus } from "@/hooks/useStatus";
import { isMobileBrowser } from "@/lib/device";
import { NETWORKS } from "@/lib/networks";
import type { NetworkName } from "@/lib/sponsorship";

/** viem only types `wallet_watchAsset` for ERC-20, so describe the request loosely. */
type WatchAssetProvider = {
  request: (args: { method: "wallet_watchAsset"; params: object }) => Promise<unknown>;
};

type State = "idle" | "switching" | "adding" | "added" | "declined" | "wrong-network" | "manual";

/** True when the visitor dismissed the wallet prompt (EIP-1193 code 4001). */
function isRejection(error: unknown): boolean {
  for (let e = error; e; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: unknown }).code === 4001) return true;
  }
  return false;
}

/** Coinbase Wallet and WalletConnect can't add ERC-1155 tickets, nor can a plain mobile browser. */
function canWatchAsset({ id, type }: Connector): boolean {
  const name = id.toLowerCase();
  if (name.includes("coinbase") || name.includes("walletconnect") || type === "walletConnect") {
    return false;
  }
  return !isMobileBrowser() || "ethereum" in window;
}

/**
 * Asks the connected wallet to display a ticket (EIP-747). Support for ERC-1155 varies, so any
 * failure other than a dismissed prompt falls back to details the visitor can enter by hand.
 */
export function AddToWalletButton({ network, tokenId }: { network: NetworkName; tokenId: number }) {
  const [state, setState] = useState<State>("idle");
  const { connector, chainId, status } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const contract = useStatus().data?.contracts[network];

  if (!contract || status !== "connected" || !connector || !canWatchAsset(connector)) {
    return null;
  }

  const { chain, label } = NETWORKS[network];
  const busy = state === "switching" || state === "adding";

  async function add() {
    if (!connector || !contract) return;
    let switched = chainId === chain.id;
    try {
      if (!switched) {
        setState("switching");
        await switchChainAsync({ chainId: chain.id });
        switched = true;
      }
      setState("adding");
      const provider = (await connector.getProvider()) as WatchAssetProvider;
      const accepted = await provider.request({
        method: "wallet_watchAsset",
        params: { type: "ERC1155", options: { address: contract, tokenId: String(tokenId) } },
      });
      setState(accepted === false ? "declined" : "added");
    } catch (error) {
      if (!switched) return setState("wrong-network");
      if (isRejection(error)) return setState("declined");
      console.warn("Add to wallet failed:", error);
      setState("manual");
    }
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={add}
        disabled={busy || state === "added"}
        className={`${secondaryButton} w-full`}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : state === "added" ? (
          <Check className="size-4 text-emerald-600" aria-hidden />
        ) : (
          <Wallet className="size-4" aria-hidden />
        )}
        {state === "switching"
          ? "Switching network…"
          : state === "adding"
            ? "Confirm in wallet…"
            : state === "added"
              ? "Added to wallet"
              : "Add to Wallet"}
      </button>

      <div role="status" className="text-sm text-muted">
        {state === "declined" && <p className="mt-2">Not added. You can try again anytime.</p>}
        {state === "wrong-network" && (
          <p className="mt-2">Switch your wallet to {label}, then try again.</p>
        )}
        {state === "manual" && (
          <div className="mt-2 space-y-2 rounded-lg border border-line bg-canvas p-3">
            <p>
              Your wallet couldn&apos;t add it automatically. In your wallet, choose Import NFT on{" "}
              {label} and enter:
            </p>
            <dl className="space-y-2">
              <div>
                <dt>Contract address</dt>
                <dd className="font-mono text-xs break-all text-ink">{contract}</dd>
              </div>
              <div>
                <dt>Token ID</dt>
                <dd className="font-mono text-xs text-ink">{tokenId}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2">
              <CopyButton value={contract} label="Copy address" />
              <CopyButton value={String(tokenId)} label="Copy ID" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
