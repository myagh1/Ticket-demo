import type { Metadata } from "next";
import { Suspense } from "react";

import { gutter, PageHeader } from "@/components/layout";
import { TicketsView } from "@/components/TicketsView";

export const metadata: Metadata = { title: "My Tickets" };

export default function TicketsPage() {
  return (
    <>
      <PageHeader title="My Tickets">
        <p>
          Read live from the TicketPass contract. Show a QR code to prove ownership, or transfer a
          ticket to another wallet.
        </p>
      </PageHeader>
      {/* TicketsView reads the query string, which is only known at request time. */}
      <Suspense fallback={<p className={`py-16 text-sm text-muted ${gutter}`}>Loading…</p>}>
        <TicketsView />
      </Suspense>
    </>
  );
}
