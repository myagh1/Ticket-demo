import type { Metadata } from "next";

import { PageHeader } from "@/components/layout";
import { MintPanel } from "@/components/MintPanel";

export const metadata: Metadata = { title: "Mint a ticket" };

export default function MintPage() {
  return (
    <>
      <PageHeader title="Mint a free ticket">
        <p>
          Pick one of three sample events. The site pays the network fee and sends the ticket to
          your wallet.
        </p>
      </PageHeader>
      <MintPanel />
    </>
  );
}
