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
  title: "Smart contracts",
  description:
    "How a free ticket mint works, the TicketPass source code explained in plain English, and other places smart contracts could be useful.",
};

const SECTIONS = [
  { href: "#lifecycle", label: "Follow a mint" },
  { href: "#source", label: "Read the code" },
  { href: "#outlook", label: "Other uses" },
];

const lead = "mt-4 max-w-xl text-lg leading-relaxed text-pretty text-muted";

export default function SmartContractsPage() {
  return (
    <>
      <PageHeader title="How the contract behind these tickets works">
        <p>
          A smart contract is a program stored on a blockchain. Anyone can read its rules, and it
          runs the same way for everyone. The one on this site issues tickets.
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base font-medium">
          {SECTIONS.map(({ href, label }) => (
            <li key={href}>
              <a href={href} className="text-accent-hover underline-offset-4 hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </PageHeader>

      <section aria-labelledby="lifecycle" className="shell pb-20 sm:pb-28">
        <div className="mb-10 border-t border-line pt-10">
          <h2 id="lifecycle" className="type-title">
            Follow one ticket from click to wallet
          </h2>
          <p className={lead}>
            Pick a step to see what it does, how long it takes, and who pays for it. The times are
            typical figures, so your own mint may differ.
          </p>
        </div>
        <Lifecycle />
      </section>

      <section aria-labelledby="source" className="bg-surface">
        <div className="shell pt-20 pb-14 sm:pt-28 sm:pb-20">
          <h2 id="source" className="type-title">
            The contract in plain English
          </h2>
          <p className={`${lead} mb-12`}>
            These are four excerpts from the deployed source. Choose a note to highlight the lines
            it explains.
          </p>
          {EXCERPTS.map((excerpt) => (
            <AnnotatedCode key={excerpt.id} {...excerpt} />
          ))}
          <div className="flex flex-wrap items-baseline justify-between gap-x-14 gap-y-4 border-t border-line pt-8">
            <p className="max-w-2xl leading-relaxed text-pretty text-muted">
              <span className="font-medium text-ink">What you still have to trust: </span>
              the administrator can raise a supply cap or change the transfer rule later. Every
              change is a public transaction, so holders can see it happen, but they can&apos;t
              veto it.
            </p>
            <ExplorerLink href={CONTRACT_SOURCE_URL}>Full source on GitHub</ExplorerLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="outlook">
        <div className="shell pt-20 pb-12 sm:pt-28 sm:pb-14">
          <h2 id="outlook" className="type-title">
            Where else this could be useful
          </h2>
          <p className={lead}>
            A ticket is a simple case of a rule that enforces itself. Finance, property, and hiring
            have the same kind of problem. For each one I&apos;ve included what still gets in the
            way.
          </p>
        </div>
        <Outlook />
      </section>

      <section className="border-t border-line">
        <div className="shell flex flex-wrap items-center justify-between gap-6 py-14 sm:py-16">
          <p className="type-title">Try it with a ticket of your own</p>
          <Link href="/mint" className={primaryButton}>
            Mint a free ticket
          </Link>
        </div>
      </section>
    </>
  );
}
