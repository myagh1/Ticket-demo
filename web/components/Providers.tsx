"use client";

import "@rainbow-me/rainbowkit/styles.css";

import { lightTheme, RainbowKitProvider } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { WagmiProvider } from "wagmi";
import { reconnect } from "wagmi/actions";

import { useStatus } from "@/hooks/useStatus";
import { NETWORKS } from "@/lib/networks";
import { wagmiConfig } from "@/lib/wagmi";

const baseTheme = lightTheme({ accentColor: "#5266eb", borderRadius: "large" });
const theme = {
  ...baseTheme,
  colors: { ...baseTheme.colors, connectButtonText: "#181d27", modalText: "#181d27" },
  fonts: { body: "var(--font-dm-sans), sans-serif" },
  radii: { ...baseTheme.radii, connectButton: "9999px" },
  shadows: { ...baseTheme.shadows, connectButton: "none" },
};

/**
 * Mobile browsers can suspend the page while the visitor approves in a wallet app, so the
 * connection is missed. Try to restore it when they come back.
 */
function useReconnectOnReturn() {
  useEffect(() => {
    let timer: number | undefined;
    const scheduleReconnect = () => {
      window.clearTimeout(timer);
      // Returning can fire both events, and the wallet's reply may take a moment to arrive.
      timer = window.setTimeout(() => {
        if (document.visibilityState !== "visible") return;
        if (wagmiConfig.state.status !== "disconnected") return;
        void reconnect(wagmiConfig);
      }, 500);
    };
    window.addEventListener("focus", scheduleReconnect);
    document.addEventListener("visibilitychange", scheduleReconnect);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", scheduleReconnect);
      document.removeEventListener("visibilitychange", scheduleReconnect);
    };
  }, []);
}

/** Connects new wallets to whichever network the server reports as active. */
function WalletKit({ children }: { children: ReactNode }) {
  const { data } = useStatus();
  return (
    <RainbowKitProvider
      theme={theme}
      modalSize="compact"
      appInfo={{ appName: "TicketPass", learnMoreUrl: "https://ethereum.org/wallets/" }}
      initialChain={data ? NETWORKS[data.activeNetwork].chain : undefined}
    >
      {children}
    </RainbowKitProvider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  useReconnectOnReturn();
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <WalletKit>
          <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </WalletKit>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
