"use client";

import "@rainbow-me/rainbowkit/styles.css";

import { lightTheme, RainbowKitProvider } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { useState, type ReactNode } from "react";
import { WagmiProvider } from "wagmi";

import { useStatus } from "@/hooks/useStatus";
import { NETWORKS } from "@/lib/networks";
import { wagmiConfig } from "@/lib/wagmi";

const theme = lightTheme({ accentColor: "#2563EB", borderRadius: "medium" });

/** Connects new wallets to whichever network the server reports as active. */
function WalletKit({ children }: { children: ReactNode }) {
  const { data } = useStatus();
  return (
    <RainbowKitProvider
      theme={theme}
      initialChain={data ? NETWORKS[data.activeNetwork].chain : undefined}
    >
      {children}
    </RainbowKitProvider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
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
