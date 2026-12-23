import Link from "next/link";

import { primaryButton, secondaryButton } from "@/components/buttons";
import { SourceLines } from "@/components/contracts/SourceLines";
import { HeroPass } from "@/components/HeroPass";
import { Index } from "@/components/layout";
import { StatusStrip } from "@/components/StatusStrip";


const STEPS = [
  {
    title: "Connect Wallet",
    body: "Use MetaMask or any browser wallet. No account, email, or card.",
  },
  {
    title: "Free Gasless Mint",
    body: "Nothing to sign and no gas to pay. Our relayer mints your ticket.",
  },
  {
    title: "Verify & Transfer On-Chain",
    body: "Prove ownership with a QR code, or send the ticket to any wallet.",
  },
];

export default function Home() {
  return (
    <>
      <section className="shell pt-14 sm:pt-20">
        <h1 className="type-display max-w-[62rem]">
          Ticketing, Reimagined <span className="whitespace-nowrap">On-Chain</span> — Try It Free
        </h1>
        <div className="mt-10 grid gap-x-14 gap-y-12 sm:mt-12 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:pb-16">
            <p className="max-w-md text-[17px] leading-relaxed text-pretty text-muted">
              Traditional ticketing is full of middlemen, high fees, and fraud. With smart
              contracts, tickets become programmable digital assets that live in your own wallet. In
              this demonstration, we&apos;ve removed every cost and intermediary so you can
              experience the future of ownership for free.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/mint" className={primaryButton}>
                Mint a Free Ticket
              </Link>
              <Link href="/tickets" className={secondaryButton}>
                View My Tickets
              </Link>
            </div>
          </div>
          {/* The pass hangs over the edge of the band below. */}
          <div className="relative z-10 -mb-24 lg:col-span-7 lg:-mb-28">
            <HeroPass />
          </div>
        </div>
      </section>

      <section aria-label="Live status" className="band relative overflow-hidden">
        <div className="rosette -bottom-72 -left-40 w-[40rem] bg-canvas/12" aria-hidden />
        <div className="shell relative pt-36 pb-14 sm:pb-16">
          <StatusStrip />
        </div>
      </section>

      <section
        aria-labelledby="how"
        className="shell grid gap-x-14 gap-y-10 py-20 sm:py-28 lg:grid-cols-12"
      >
        <h2 id="how" className="type-title lg:col-span-4">
          How it works
        </h2>
        <ol className="lg:col-span-8">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="grid grid-cols-[2.5rem_1fr] gap-y-2 border-t border-line py-7 last:border-b sm:grid-cols-[4rem_1fr_1fr] sm:items-baseline sm:gap-x-6"
            >
              <Index value={index + 1} />
              <h3 className="type-subtitle">{step.title}</h3>
              <p className="col-start-2 leading-relaxed text-pretty text-muted sm:col-start-3">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="contract" className="border-t border-line bg-white">
        <div className="shell grid items-center gap-x-14 gap-y-10 py-20 sm:py-28 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <SourceLines excerptId="mint-to" first={84} last={92} />
          </div>
          <div className="lg:col-span-5">
            <h2 id="contract" className="type-title">
              Read the contract behind the ticket
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-pretty text-muted">
              These few lines issue every ticket on this site. See the rest explained in plain
              English, follow a mint from wallet to blockchain, and find out where else the same
              idea applies.
            </p>
            <Link href="/smart-contracts" className={`${secondaryButton} mt-8`}>
              Explore Smart Contracts
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
