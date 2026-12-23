import type { ReactNode } from "react";

import { ChainOfTitle } from "@/components/contracts/ChainOfTitle";
import { Index } from "@/components/layout";

const MARKETS = [
  {
    title: "Instant payments and T+0 settlement",
    lead: "Most payments are a promise first and a transfer later. On a blockchain, the message that says “paid” is the payment.",
    today:
      "US stock trades settle one business day after the trade. Card sales often take a few days to reach the merchant.",
    onChain:
      "Money and asset change hands in the same transaction, in seconds, at any hour. If one side fails, neither side moves.",
    catch:
      "Settling every trade instantly means funding every trade up front. Today's netting exists partly to avoid that.",
  },
  {
    title: "Tokenized financial assets",
    lead: "Funds, bonds, and private credit can be issued as tokens, with the ownership record and its rules in one place.",
    today:
      "Transfer agents, custodians, and brokers each keep their own books and spend effort reconciling them.",
    onChain:
      "One shared record can enforce who may hold the asset, pay out income, and accept it as collateral around the clock.",
    catch: "A token is only as good as the legal claim behind it. The issuer still has to honor it.",
  },
  {
    title: "Fraud-resistant event ticketing",
    lead: "The use case you can try here. A ticket's authenticity becomes a public fact, not a judgment about a screenshot.",
    today: "A PDF or barcode can be copied and sold twice, and a buyer finds out at the gate.",
    onChain:
      "Each ticket has one current owner that anyone can check, and the organizer can set the resale rules in code.",
    catch:
      "Venues must scan against the live record, and lost wallets need a recovery plan before this suits every fan.",
  },
];

const CLOSING = [
  {
    title: "The buyer funds escrow",
    body: "The purchase money goes into a contract that neither side can empty alone.",
  },
  {
    title: "The contract checks the title",
    body: "It confirms the seller holds the deed token, recorded liens are cleared, and everyone has signed.",
  },
  {
    title: "Deed and money swap",
    body: "Both move in one transaction. If any check fails, the buyer's money and the seller's deed stay put.",
  },
];

const AUTOMATIONS = [
  {
    title: "Parametric insurance",
    when: "A verified feed reports a flight three hours late, or a season's rainfall below the agreed level",
    then: "The policy pays the traveler or farmer at once, with no claim form",
    body: "The policy names a measurable event and a fixed payout. Nobody has to assess the damage or haggle over the amount.",
    catch: "The payout follows the data, not the loss. A bad feed or a poor trigger pays the wrong amount.",
  },
  {
    title: "Instant royalty splits",
    when: "A song, patent license, or product sale clears",
    then: "Every contributor's share lands in the same second: say 50% artist, 30% producer, 20% songwriter",
    body: "Royalties often arrive months later, through several sets of books. A contract can divide the money as it comes in.",
    catch: "It can only split money that reaches it. Sales made elsewhere still need honest reporting.",
  },
  {
    title: "Supply-chain provenance",
    when: "A handbag or a batch of medicine is scanned at each handoff",
    then: "A signed entry joins its history, which the buyer can read from factory to shelf",
    body: "Counterfeits thrive in the gaps between companies. A shared history that no single party can rewrite makes a gap obvious.",
    catch: "The chain protects the record, not the box. The tag on the product must be hard to copy or swap.",
  },
];

export function Outlook() {
  return (
    <>
      <div className="shell pb-16 sm:pb-24">
        {MARKETS.map((topic) => (
          <article
            key={topic.title}
            className="grid gap-x-14 gap-y-6 border-t border-line py-12 sm:py-14 lg:grid-cols-12"
          >
            <h3 className="type-subtitle lg:col-span-4">{topic.title}</h3>
            <div className="lg:col-span-8">
              <p className="max-w-2xl text-lg leading-relaxed text-pretty">{topic.lead}</p>
              <dl className="mt-7 grid gap-x-10 gap-y-6 text-[15px] leading-relaxed sm:grid-cols-2">
                <Point term="Today">{topic.today}</Point>
                <Point term="With a smart contract">{topic.onChain}</Point>
              </dl>
              <Catch className="mt-6 text-muted">{topic.catch}</Catch>
            </div>
          </article>
        ))}
      </div>
      <RealEstate />
      <Credentials />
      <Automations />
    </>
  );
}

function RealEstate() {
  return (
    <section aria-labelledby="real-estate" className="band relative overflow-hidden">
      <div className="rosette -top-52 -right-52 w-[46rem] bg-canvas/12" aria-hidden />
      <div className="shell relative py-20 sm:py-28">
        <h3 id="real-estate" className="type-display max-w-4xl">
          A house deed you never have to doubt
        </h3>

        <div className="mt-12 grid gap-x-14 gap-y-12 sm:mt-16 lg:grid-cols-12">
          <div className="space-y-5 text-[17px] leading-relaxed text-pretty text-canvas/80 lg:col-span-7">
            <p>
              Proving who owns a home in the United States means searching records spread across
              thousands of county offices. Some are digital, some are scanned paper, and few connect
              to each other. An old lien can go unnoticed. A forged deed can be recorded, because
              many offices file documents without confirming that the owner signed them.
            </p>
            <p>
              Buyers cover that uncertainty with title insurance. A smart contract goes after the
              uncertainty itself. If the deed is an NFT, one token stands for one property, and every
              sale adds a permanent, public link to its history. Anyone can trace the chain of title
              in seconds, and nobody can slip a forged link into it.
            </p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="border-t border-canvas/30 pt-4 font-serif text-6xl leading-none tracking-tight sm:text-7xl">
              $2,000–4,000
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-canvas/75">
              Rough cost of title insurance on a $400,000 home, using the commonly quoted 0.5% to 1%
              of the price. Rates vary by state and policy.
            </p>
          </div>
        </div>

        <ChainOfTitle />

        <h4 className="type-subtitle mt-16 sm:mt-20">Closing day, run by an escrow contract</h4>
        <ol className="mt-6 grid gap-x-10 md:grid-cols-3">
          {CLOSING.map((step, index) => (
            <li key={step.title} className="border-t border-canvas/25 py-5">
              <Index value={index + 1} className="text-accent-light" />
              <p className="mt-3 font-semibold">{step.title}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-pretty text-canvas/75">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-x-14 gap-y-6 border-t border-canvas/25 pt-8 text-[15px] leading-relaxed lg:grid-cols-12">
          <p className="text-pretty lg:col-span-6">
            <span className="font-semibold">The payoff: </span>
            <span className="text-canvas/80">
              less searching, fewer middlemen, and far less risk left to insure. That is where the
              closing costs come down.
            </span>
          </p>
          <Catch className="text-canvas/80 lg:col-span-6">
            The law has to recognize the token as the deed. Each property&apos;s history must be
            checked once before it goes on-chain, and courts need a way to fix theft, inheritance,
            and lost keys.
          </Catch>
        </div>
      </div>
    </section>
  );
}

function Credentials() {
  return (
    <section
      aria-labelledby="credentials"
      className="shell grid items-center gap-x-14 gap-y-12 py-20 sm:py-28 lg:grid-cols-12"
    >
      <div className="lg:col-span-6">
        <h3 id="credentials" className="type-title">
          Diplomas and credentials that prove themselves
        </h3>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-pretty">
          A university or licensing board issues the credential straight to the graduate&apos;s
          wallet. An employer checks it in seconds, without waiting on a registrar or taking a
          résumé at its word.
        </p>
        <p className="mt-5 max-w-lg leading-relaxed text-pretty text-muted">
          TicketPass already has the switch this needs. With transfers turned off, a token cannot
          move to another wallet, so a degree could not be sold or lent. Nobody but the issuer can
          create one, and a changed copy would not match the record.
        </p>
        <Catch className="mt-5 max-w-lg text-muted">
          Public records last. Grades and personal details should stay off-chain, and a license needs
          a way to be revoked.
        </Catch>
      </div>
      <SampleDiploma />
    </section>
  );
}

function SampleDiploma() {
  return (
    <figure className="lg:col-span-6 lg:pl-6">
      <div className="relative overflow-hidden rounded-[3px] bg-white p-3 shadow-raised lg:rotate-1">
        <div className="relative overflow-hidden border border-ink/25 px-6 py-10 text-center sm:px-10 sm:py-12">
          <div className="rosette top-1/2 left-1/2 w-[30rem] -translate-1/2 bg-accent/12" aria-hidden />
          <div className="relative">
            <p className="text-sm">Example State University</p>
            <p className="mt-5 font-serif text-4xl leading-none tracking-tight sm:text-5xl">
              Bachelor of Science
            </p>
            <p className="mt-3 text-muted">in Finance, with honors</p>
            <dl className="mx-auto mt-9 grid max-w-sm grid-cols-2 gap-x-6 gap-y-4 border-t border-ink/20 pt-5 text-left text-[13px]">
              <Field label="Held by" value="0x71C4…9A3e" />
              <Field label="Issued by" value="0xE5a0…0b41" />
              <Field label="Transferable" value="No" />
              <Field label="Revoked" value="No" />
            </dl>
          </div>
        </div>
      </div>
      <figcaption className="mt-5 text-center text-[13px] text-muted">
        An invented example. No such credential exists.
      </figcaption>
    </figure>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="mt-0.5 font-mono">{value}</dd>
    </div>
  );
}

/** Three agreements that boil down to "when this, then that", printed as tear-off slips. */
function Automations() {
  return (
    <section aria-labelledby="automations" className="border-t border-line">
      <div className="shell py-20 sm:py-28">
        <h3 id="automations" className="type-title max-w-2xl">
          Three more, each a simple “when” and “then”
        </h3>
        <div className="mt-12 grid items-start gap-x-8 gap-y-14 lg:grid-cols-3">
          {AUTOMATIONS.map((item, index) => (
            <article key={item.title} className={["", "lg:mt-14", "lg:mt-28"][index]}>
              <h4 className="type-subtitle">{item.title}</h4>
              <dl className="mt-5 drop-shadow-[0_10px_18px_rgb(17_19_21/0.1)]">
                <div className="rounded-t-[3px] bg-white px-5 pt-5 pb-6">
                  <dt className="font-mono text-xs text-accent">When</dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-pretty">{item.when}</dd>
                </div>
                <div className="receipt-edge bg-white" aria-hidden />
                <div className="mt-[3px] rounded-[3px] bg-ink px-5 py-5 text-canvas">
                  <dt className="font-mono text-xs text-accent-light">Then</dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-pretty">{item.then}</dd>
                </div>
              </dl>
              <p className="mt-6 text-[15px] leading-relaxed text-pretty text-muted">{item.body}</p>
              <Catch className="mt-3 text-muted">{item.catch}</Catch>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Point({ term, children }: { term: string; children: string }) {
  return (
    <div className="border-t border-line pt-4">
      <dt className="font-semibold">{term}</dt>
      <dd className="mt-1 text-pretty text-muted">{children}</dd>
    </div>
  );
}

/** What still stands in the way. Every use case on the page names one. */
function Catch({ className, children }: { className: string; children: ReactNode }) {
  return (
    <p className={`text-[15px] leading-relaxed text-pretty ${className}`}>
      <span className="font-semibold">The catch: </span>
      {children}
    </p>
  );
}
