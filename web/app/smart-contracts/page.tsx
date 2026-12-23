import type { Metadata } from "next";
import Link from "next/link";

import { AnnotatedCode } from "@/components/contracts/AnnotatedCode";
import { Lifecycle } from "@/components/contracts/Lifecycle";
import { Outlook } from "@/components/contracts/Outlook";
import { gutter, PageHeader, SectionHeading } from "@/components/layout";
import { ExplorerLink, primaryButton } from "@/components/ui";
import { CONTRACT_SOURCE_URL, EXCERPTS } from "@/lib/contractWalkthrough";

export const metadata: Metadata = {
  title: "Smart Contracts",
  description:
    "How a sponsored ticket mint works, the TicketPass source code in plain English, and where smart contracts go next.",
};

const SECTIONS = [
  { href: "#lifecycle", label: "Follow a mint" },
  { href: "#source", label: "Read the code" },
  { href: "#outlook", label: "Look ahead" },
];

export default function SmartContractsPage() {
  return (
    <>
      <PageHeader title="Agreements that carry themselves out">
        <p>
          A smart contract is a program stored on a blockchain. It runs exactly as written, and
          anyone can read its rules. This one issues tickets.
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
          {SECTIONS.map(({ href, label }) => (
            <li key={href}>
              <a href={href} className="text-accent underline-offset-4 hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </PageHeader>

      <section aria-labelledby="lifecycle" className="border-b border-line">
        <div className={`py-14 sm:py-20 ${gutter}`}>
          <SectionHeading id="lifecycle" title="The life of a free ticket">
            Select a stage to see what it does, how long it takes, and who pays. Times are typical,
            not measured live.
          </SectionHeading>
        </div>
        <Lifecycle />
      </section>

      <section aria-labelledby="source" className="border-b border-line">
        <div className={`py-14 sm:py-20 ${gutter}`}>
          <SectionHeading id="source" title="The contract, in plain English">
            Four excerpts from the real source code. Choose a note to highlight the lines it
            explains.
          </SectionHeading>
        </div>
        {EXCERPTS.map((excerpt) => (
          <AnnotatedCode key={excerpt.id} {...excerpt} />
        ))}
        <div
          className={`flex flex-wrap items-baseline justify-between gap-x-12 gap-y-4 border-t border-line py-8 text-[15px] ${gutter}`}
        >
          <p className="max-w-2xl leading-relaxed text-pretty text-muted">
            <span className="font-medium text-ink">What you still have to trust: </span>
            the administrator can raise a supply cap or change the transfer rule later. Each change
            is a public transaction, so it can be seen by anyone, but not vetoed.
          </p>
          <ExplorerLink href={CONTRACT_SOURCE_URL}>Full source on GitHub</ExplorerLink>
        </div>
      </section>

      <section aria-labelledby="outlook">
        <div className={`py-14 sm:py-20 ${gutter}`}>
          <SectionHeading id="outlook" title="The future of smart contracts">
            The pattern behind a ticket, a set of rules that executes itself, reaches well beyond
            events. Here is where it could matter, and what stands in the way.
          </SectionHeading>
        </div>
        <Outlook />
        <div
          className={`flex flex-wrap items-center justify-between gap-6 border-t border-line bg-white py-10 ${gutter}`}
        >
          <p className="type-heading">See it work with a real ticket, free of charge.</p>
          <Link href="/mint" className={primaryButton}>
            Mint a Free Ticket
          </Link>
        </div>
      </section>
    </>
  );
}
