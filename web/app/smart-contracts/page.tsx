import type { Metadata } from "next";
import Link from "next/link";

import { primaryButton } from "@/components/buttons";
import { AnnotatedCode } from "@/components/contracts/AnnotatedCode";
import { Lifecycle } from "@/components/contracts/Lifecycle";
import { Outlook } from "@/components/contracts/Outlook";
import { PageHeader } from "@/components/layout";
import { ExplorerLink } from "@/components/ui";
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
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          {SECTIONS.map(({ href, label }) => (
            <li key={href}>
              <a href={href} className="text-accent underline-offset-4 hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </PageHeader>

      <section aria-labelledby="lifecycle" className="shell pb-20 sm:pb-28">
        <div className="mb-10 max-w-2xl">
          <h2 id="lifecycle" className="type-title">
            The life of a free ticket
          </h2>
          <p className="mt-4 max-w-lg leading-relaxed text-pretty text-muted">
            Select a stage to see what it does, how long it takes, and who pays. Times are typical,
            not measured live.
          </p>
        </div>
        <Lifecycle />
      </section>

      <section aria-labelledby="source" className="border-t border-line">
        <div className="shell pt-20 pb-12 sm:pt-28">
          <h2 id="source" className="type-title">
            The contract, in plain English
          </h2>
          <p className="mt-4 mb-12 max-w-lg leading-relaxed text-pretty text-muted sm:mb-16">
            Four excerpts from the real source code. Choose a note to highlight the lines it
            explains.
          </p>
          {EXCERPTS.map((excerpt) => (
            <AnnotatedCode key={excerpt.id} {...excerpt} />
          ))}
          <div className="flex flex-wrap items-baseline justify-between gap-x-14 gap-y-4 border-t border-line pt-8 text-[15px]">
            <p className="max-w-2xl leading-relaxed text-pretty text-muted">
              <span className="font-semibold text-ink">What you still have to trust: </span>
              the administrator can raise a supply cap or change the transfer rule later. Each
              change is a public transaction, so it can be seen by anyone, but not vetoed.
            </p>
            <ExplorerLink href={CONTRACT_SOURCE_URL}>Full source on GitHub</ExplorerLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="outlook" className="border-t border-line">
        <div className="shell pt-20 pb-12 sm:pt-28 sm:pb-16">
          <h2 id="outlook" className="type-display max-w-4xl">
            The future of smart contracts
          </h2>
          <p className="mt-8 max-w-lg text-[17px] leading-relaxed text-pretty text-muted lg:ml-[calc(100%/3)] lg:pl-5">
            The pattern behind a ticket, a set of rules that executes itself, reaches well beyond
            events. Here is where it could matter, and what stands in the way.
          </p>
        </div>
        <Outlook />
      </section>

      <section className="border-t border-line bg-white">
        <div className="shell flex flex-wrap items-center justify-between gap-6 py-12 sm:py-16">
          <p className="type-title">See it work with a real ticket.</p>
          <Link href="/mint" className={primaryButton}>
            Mint a Free Ticket
          </Link>
        </div>
      </section>
    </>
  );
}
