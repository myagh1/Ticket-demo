import Link from "next/link";

import { HeroPass } from "@/components/HeroPass";
import { gutter, SectionHeading } from "@/components/layout";
import { StatusStrip } from "@/components/StatusStrip";
import { primaryButton, secondaryButton } from "@/components/ui";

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
      <section className={`border-b border-line py-14 sm:py-20 ${gutter}`}>
        <h1 className="type-display max-w-4xl">
          Ticketing, Reimagined <span className="whitespace-nowrap">On-Chain</span> — Try It Free
        </h1>
        <div className="mt-10 grid gap-x-12 gap-y-12 sm:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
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
          <div className="lg:col-span-7">
            <HeroPass />
          </div>
        </div>
      </section>

      <StatusStrip />

      <section aria-labelledby="how" className="border-b border-line">
        <div className={`py-14 sm:py-20 ${gutter}`}>
          <SectionHeading id="how" title="How it works" />
        </div>
        <ol className="grid divide-y divide-line border-t border-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {STEPS.map((step, index) => (
            <li key={step.title} className={`py-8 sm:py-10 ${gutter}`}>
              <h3 className="type-heading">
                <span className="mr-2.5 text-accent tabular-nums">{index + 1}</span>
                {step.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-pretty text-muted">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="contract"
        className={`grid items-end gap-x-12 gap-y-7 py-14 sm:py-20 lg:grid-cols-12 ${gutter}`}
      >
        <div className="lg:col-span-7">
          <h2 id="contract" className="type-title">
            Read the contract behind the ticket
          </h2>
          <p className="mt-4 max-w-lg leading-relaxed text-pretty text-muted">
            Follow a mint from wallet to blockchain, see the real source code explained in plain
            English, and find out where else the same idea applies.
          </p>
        </div>
        <div className="lg:col-span-5">
          <Link href="/smart-contracts" className={secondaryButton}>
            Explore Smart Contracts
          </Link>
        </div>
      </section>
    </>
  );
}
