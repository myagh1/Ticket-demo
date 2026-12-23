import Link from "next/link";

import { primaryButton, secondaryButton } from "@/components/buttons";
import { SourceLines } from "@/components/contracts/SourceLines";
import { HeroPass } from "@/components/HeroPass";
import { HowItWorks } from "@/components/HowItWorks";
import { StatusStrip } from "@/components/StatusStrip";

export default function Home() {
  return (
    <>
      <section className="hero-wash">
        <div className="shell pt-16 pb-16 text-center sm:pt-24 sm:pb-20">
          <h1 className="type-display mx-auto max-w-3xl">
            Event tickets issued by a smart contract
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-pretty text-muted">
            I built TicketPass to show what ticketing looks like when the ownership record is
            public. Pick an event and a real NFT ticket goes to your wallet. It costs you nothing.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/mint" className={primaryButton}>
              Mint a free ticket
            </Link>
            <Link href="/smart-contracts" className={secondaryButton}>
              See how it works
            </Link>
          </div>
          <div className="mx-auto mt-14 max-w-2xl text-left sm:mt-16">
            <HeroPass />
          </div>
        </div>
      </section>

      <section aria-label="Live status" className="shell">
        <StatusStrip />
      </section>

      <section aria-labelledby="how" className="shell py-20 sm:py-28">
        <h2 id="how" className="type-title max-w-xl">
          What happens when you mint a ticket
        </h2>
        <HowItWorks />
      </section>

      <section aria-labelledby="contract" className="bg-surface">
        <div className="shell grid items-center gap-x-16 gap-y-10 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="contract" className="type-title">
              This code issues every ticket on the site
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-pretty text-muted">
              It checks who is asking and how many tickets are left, then records the new owner. I
              wrote up the rest of the contract in plain English, along with where the same idea
              could be useful outside of events.
            </p>
            <Link href="/smart-contracts" className={`${secondaryButton} mt-8`}>
              Read the walkthrough
            </Link>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <SourceLines excerptId="mint-to" first={84} last={92} />
          </div>
        </div>
      </section>
    </>
  );
}
