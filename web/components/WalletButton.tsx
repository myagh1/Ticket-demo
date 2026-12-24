"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

/**
 * RainbowKit's own button renders nothing until its scripts have loaded, which left a gap in the
 * nav on every page load. Drawing the disconnected state here puts it in the server's HTML.
 */
export function WalletButton() {
  return (
    <ConnectButton.Custom>
      {({ account, mounted, openConnectModal }) =>
        mounted && account ? (
          <ConnectButton
            showBalance={false}
            chainStatus={{ smallScreen: "none", largeScreen: "icon" }}
            accountStatus="address"
          />
        ) : (
          <button
            type="button"
            onClick={openConnectModal}
            className="h-10 cursor-pointer rounded-full bg-accent px-3.5 font-bold text-white transition-colors hover:bg-accent-hover"
          >
            Connect wallet
          </button>
        )
      }
    </ConnectButton.Custom>
  );
}
