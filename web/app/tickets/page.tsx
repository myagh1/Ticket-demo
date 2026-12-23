import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout";
import { TicketsView } from "@/components/TicketsView";

export const metadata: Metadata = { title: "My tickets" };

export default function TicketsPage() {
  return (
    <>
      <PageHeader title="My tickets">
        <p>
          This list comes straight from the TicketPass contract. Open a ticket&apos;s QR code to show
          that you own it, or send it to another wallet.
        </p>
      </PageHeader>
      {/* TicketsView reads the query string, which is only known at request time. */}
      <Suspense fallback={<p className="shell py-20 text-sm text-muted">Loading…</p>}>
        <TicketsView />
      </Suspense>
    </>
  );
}
