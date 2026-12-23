import type { Metadata } from "next";

import { MintPanel } from "@/components/MintPanel";

export const metadata: Metadata = { title: "Mint" };

export default function MintPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mint a free ticket</h1>
      <p className="mt-3 max-w-xl text-muted">
        Pick an event, then sign a message. We pay the gas and the ticket lands in your wallet.
      </p>
      <MintPanel />
    </>
  );
}
