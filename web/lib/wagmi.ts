import { connectorsForWallets } from "@rainbow-me/rainbowkit";
import {
  coinbaseWallet,
  injectedWallet,
  metaMaskWallet,
  walletConnectWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { createConfig, http } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();

// Without a WalletConnect project id, only browser-extension wallets are offered. They connect
// directly, so local development works with no extra setup.
const connectors = connectorsForWallets(
  [
    {
      groupName: "Wallets",
      wallets: projectId
        ? [injectedWallet, metaMaskWallet, coinbaseWallet, walletConnectWallet]
        : [injectedWallet],
    },
  ],
  // RainbowKit requires a value even when no WalletConnect wallet is listed.
  { appName: "TicketPass", projectId: projectId || "injected-only" },
);

export const wagmiConfig = createConfig({
  chains: [base, baseSepolia],
  connectors,
  transports: { [base.id]: http(), [baseSepolia.id]: http() },
  ssr: true,
});
