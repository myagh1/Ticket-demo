import type { Metadata } from "next";

import { PageHeader } from "@/components/layout";
import { MintPanel } from "@/components/MintPanel";

export const metadata: Metadata = { title: "Mint" };

export default function MintPage() {
  return (
    <>
      <PageHeader title="Mint a free ticket">
        <p>Pick an event and mint. We pay the gas and the ticket lands in your wallet.</p>
      </PageHeader>
      <MintPanel />
    </>
  );
}
