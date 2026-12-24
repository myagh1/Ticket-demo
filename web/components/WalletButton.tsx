"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

const pill = "h-10 cursor-pointer rounded-full px-3.5 font-bold transition-colors";

/**
 * Wraps RainbowKit's button, which leaves a gap in the nav in two cases: before its scripts have
 * loaded, and on phones when the wallet is on a network other than Base. Both are drawn here.
 */
export function WalletButton() {
  return (
    <ConnectButton.Custom>
      {({ account, chain, mounted, openChainModal, openConnectModal }) => {
        if (!mounted || !account) {
          return (
            <button
              type="button"
              onClick={openConnectModal}
              className={`${pill} bg-accent text-white hover:bg-accent-hover`}
            >
              Connect wallet
            </button>
          );
        }
        // Minting works from any network and transfers ask to switch, so this is not an error.
        // The dialog offers both Base networks and a way to disconnect.
        if (!chain || chain.unsupported) {
          return (
            <button
              type="button"
              onClick={openChainModal}
              className={`${pill} border border-line bg-white text-ink hover:bg-surface`}
            >
              {account.displayName}
            </button>
          );
        }
        return (
          <ConnectButton
            showBalance={false}
            chainStatus={{ smallScreen: "none", largeScreen: "icon" }}
            accountStatus="address"
          />
        );
      }}
    </ConnectButton.Custom>
  );
}
