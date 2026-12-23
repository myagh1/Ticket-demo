"use client";

import { useSyncExternalStore } from "react";
import { useAccount } from "wagmi";

const subscribe = () => () => {};

/** A MetaMask link for this page, or null on desktop and wherever a wallet is already injected. */
function deepLink(): string | null {
  const { userAgent, maxTouchPoints } = navigator;
  const mobile =
    /Android|iPhone|iPad|iPod/i.test(userAgent) ||
    // iPadOS identifies itself as a Mac.
    (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
  if (!mobile || "ethereum" in window) return null;
  return `https://metamask.app.link/dapp/${window.location.host}${window.location.pathname}`;
}

export function MobileMetaMaskLink() {
  const { status } = useAccount();
  const href = useSyncExternalStore(subscribe, deepLink, () => null);
  if (!href || status !== "disconnected") return null;

  return (
    <div className="text-center text-sm">
      <a href={href} className="font-medium text-accent underline underline-offset-4">
        Open in MetaMask
      </a>
      <p className="mt-1 text-muted">
        Or connect Coinbase Wallet with Face ID or a passkey right here in your browser.
      </p>
    </div>
  );
}
