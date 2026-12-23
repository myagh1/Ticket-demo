import type { Metadata } from "next";
import { Suspense } from "react";

import { TicketsView } from "@/components/TicketsView";

export const metadata: Metadata = { title: "My Tickets" };

export default function TicketsPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">My Tickets</h1>
      <p className="mt-3 text-muted">Read live from the TicketPass contract.</p>
      {/* TicketsView reads the query string, which is only known at request time. */}
      <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading…</p>}>
        <TicketsView />
      </Suspense>
    </>
  );
}
