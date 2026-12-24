import { connectorsForWallets } from "@rainbow-me/rainbowkit";
import {
  coinbaseWallet,
  injectedWallet,
  metaMaskWallet,
  walletConnectWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { createConfig, http } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";

import { isMobileBrowser } from "@/lib/device";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();

// "all" offers Coinbase Smart Wallet (passkey) in the browser as well as the Coinbase Wallet app.
coinbaseWallet.preference = "all";

/**
 * "Browser Wallet" can only reach a wallet built into this browser: an extension, or a wallet app's
 * own browser. Anywhere else tapping it would do nothing, so it is left out of the list.
 */
const browserWallet = () => ({
  ...injectedWallet(),
  hidden: () => typeof window === "undefined" || !("ethereum" in window),
});

/**
 * Connecting normally ends with a request to switch to Base. On phones that needs a second trip to
 * the MetaMask app, so a visitor who approved and came back was left waiting and never connected.
 * Leaving the network alone finishes the connection right away. Transfers ask to switch later.
 */
const mobileMetaMaskWallet: typeof metaMaskWallet = (options) => {
  const wallet = metaMaskWallet(options);
  return {
    ...wallet,
    createConnector: (details) => {
      const createConnector = wallet.createConnector(details);
      return (config) => {
        const connector = createConnector(config);
        const connect: typeof connector.connect = (parameters) =>
          connector.connect({ ...parameters, chainId: undefined });
        return { ...connector, connect };
      };
    },
  };
};

const onPhone = typeof window !== "undefined" && isMobileBrowser();

// Without a WalletConnect project id, only browser-extension wallets are offered. They connect
// directly, so local development works with no extra setup.
const connectors = connectorsForWallets(
  [
    {
      groupName: "Wallets",
      wallets: projectId
        ? [
            browserWallet,
            onPhone ? mobileMetaMaskWallet : metaMaskWallet,
            coinbaseWallet,
            walletConnectWallet,
          ]
        : [browserWallet],
    },
  ],
  // RainbowKit requires a value even when no WalletConnect wallet is listed.
  {
    appName: "TicketPass",
    appDescription: "Free on-chain ERC-1155 event tickets on Base",
    appUrl:
      typeof window !== "undefined" ? window.location.origin : "https://ticket-demo-live.vercel.app",
    projectId: projectId || "injected-only",
  },
);

export const wagmiConfig = createConfig({
  chains: [base, baseSepolia],
  connectors,
  multiInjectedProviderDiscovery: true,
  transports: { [base.id]: http(), [baseSepolia.id]: http() },
  ssr: true,
});
