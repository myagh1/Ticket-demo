"use client";

import { Check, Loader2, Wallet } from "lucide-react";
import { useState } from "react";
import { useAccount, useSwitchChain, type Connector } from "wagmi";

import { secondaryButton } from "@/components/buttons";
import { CopyButton } from "@/components/ui";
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

/** WalletConnect can't add ERC-1155 tickets, nor can a mobile browser with no injected wallet. */
function canWatchAsset({ id, type }: Connector): boolean {
  if (type === "walletConnect" || id.toLowerCase().includes("walletconnect")) return false;
  return !isMobileBrowser() || "ethereum" in window;
}

/** What a visitor needs to import the ticket by hand. */
function ImportDetails({ contract, tokenId }: { contract: string; tokenId: number }) {
  return (
    <>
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
    </>
  );
}

/**
 * Asks the connected wallet to display a ticket (EIP-747). Support for ERC-1155 varies, so any
 * failure other than a dismissed prompt falls back to details the visitor can enter by hand.
 * Mobile visitors whose connection can't take the request get those details in a toggle.
 */
export function AddToWalletButton({ network, tokenId }: { network: NetworkName; tokenId: number }) {
  const [state, setState] = useState<State>("idle");
  const { connector, chainId, status } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const contract = useStatus().data?.contracts[network];

  if (!contract || status !== "connected" || !connector) return null;
  // Coinbase Wallet finds Base NFTs on its own, so link to it instead of asking it to add one.
  if (connector.id.toLowerCase().includes("coinbase")) {
    return (
      <div className="w-full">
        <a
          href="https://wallet.coinbase.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`${secondaryButton} w-full`}
        >
          <Wallet className="size-4" aria-hidden />
          View in Coinbase Wallet
        </a>
        <p className="mt-2 text-sm text-muted">
          Coinbase Wallet detects Base NFTs automatically. Check your NFTs tab (or Hidden assets in
          Settings) if it doesn&apos;t appear right away.
        </p>
      </div>
    );
  }

  const { chain, label } = NETWORKS[network];
  const busy = state === "switching" || state === "adding";

  if (!canWatchAsset(connector)) {
    if (!isMobileBrowser()) return null;
    return (
      <details className="w-full rounded-xl border border-line bg-white text-sm text-muted">
        <summary className="cursor-pointer px-4 py-2.5 font-medium text-ink">
          Import manually in MetaMask
        </summary>
        <div className="space-y-3 border-t border-line p-4">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              <span className="font-medium text-ink">Switch MetaMask to {label} first</span>{" "}
              (otherwise MetaMask flags the contract address as a personal wallet).
            </li>
            <li>Open the NFTs tab and choose Import NFT.</li>
            <li>Paste the contract address and token ID below, then tap Import.</li>
          </ol>
          <ImportDetails contract={contract} tokenId={tokenId} />
        </div>
      </details>
    );
  }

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
              : "Add to wallet"}
      </button>

      <div role="status" className="text-sm text-muted">
        {state === "declined" && <p className="mt-2">Not added. You can try again whenever you like.</p>}
        {state === "wrong-network" && (
          <p className="mt-2">Switch your wallet to {label}, then try again.</p>
        )}
        {state === "manual" && (
          <div className="mt-2 space-y-2 rounded-xl border border-line bg-surface p-3">
            <p>
              Your wallet couldn&apos;t add it automatically. In your wallet, choose Import NFT on{" "}
              {label} and enter:
            </p>
            <ImportDetails contract={contract} tokenId={tokenId} />
          </div>
        )}
      </div>
    </div>
  );
}
