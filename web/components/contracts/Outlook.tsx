import type { ReactNode } from "react";

import { ChainOfTitle } from "@/components/contracts/ChainOfTitle";

const MARKETS = [
  {
    title: "Online payments and instant settlement",
    lead: "Most payments start as a promise, and the money moves later. On a blockchain, the message that says “paid” is the payment itself.",
    today:
      "US stock trades settle one business day after the trade. Card sales often take a few days to reach the merchant.",
    onChain:
      "The money and the asset change hands in one transaction, within seconds, at any hour. If one side fails, neither side moves.",
    catch:
      "Settling every trade instantly means funding every trade up front. Netting exists today partly to avoid that.",
  },
  {
    title: "Tokenized financial assets",
    lead: "Funds, bonds, and private credit can be issued as tokens that hold the ownership record and the rules together.",
    today:
      "Transfer agents, custodians, and brokers each keep their own books, then spend time reconciling them.",
    onChain:
      "One shared record can enforce who may hold the asset and pay out its income. It can also be posted as collateral at any time of day.",
    catch: "A token is only as good as the legal claim behind it. The issuer still has to honor it.",
  },
  {
    title: "Event ticketing",
    lead: "This is the use case you can try here. Whether a ticket is genuine becomes something you look up instead of something you judge from a screenshot.",
    today: "A PDF or barcode can be copied and sold twice. The second buyer finds out at the gate.",
    onChain:
      "Each ticket has one current owner that anyone can check, and the organizer can set the resale rules in code.",
    catch:
      "Venues have to scan against the live record, and fans who lose a wallet need a way to recover their tickets.",
  },
];

const CLOSING = [
  {
    title: "The buyer funds escrow",
    body: "The purchase money goes into a contract that neither side can empty alone.",
  },
  {
    title: "The contract checks the title",
    body: "It confirms that the seller holds the deed token, recorded liens are cleared, and everyone has signed.",
  },
  {
    title: "Deed and money swap",
    body: "Both move in one transaction. If any check fails, the buyer keeps the money and the seller keeps the deed.",
  },
];

const AUTOMATIONS = [
  {
    title: "Parametric insurance",
    when: "A verified data feed reports a flight three hours late, or a season's rainfall below the agreed level",
    then: "The policy pays the traveler or farmer right away, with no claim form",
    body: "The policy names a measurable event and a fixed payout, so nobody has to assess the damage or argue over the amount.",
    catch: "The payout follows the data, which may not match the actual loss. A bad feed pays the wrong amount.",
  },
  {
    title: "Royalty splits",
    when: "A song, patent license, or product sale clears",
    then: "Each contributor is paid in the same second: say 50% to the artist, 30% to the producer, and 20% to the songwriter",
    body: "Royalties often arrive months late after passing through several sets of books. A contract can divide the money as it comes in.",
    catch: "It can only split money that reaches it. Sales made elsewhere still need honest reporting.",
  },
  {
    title: "Supply chain tracking",
    when: "A handbag or a batch of medicine is scanned at each handoff",
    then: "A signed entry joins its history, which the buyer can read from factory to shelf",
    body: "Counterfeits get in where one company's records stop and the next company's begin. In a shared history that no single party can rewrite, a gap is easy to spot.",
    catch: "The blockchain protects the record and can't protect the box. The tag on the product has to be hard to copy or swap.",
  },
];

export function Outlook() {
  return (
    <>
      <div className="shell pb-16 sm:pb-24">
        {MARKETS.map((topic) => (
          <article
            key={topic.title}
            className="grid gap-x-14 gap-y-5 border-t border-line py-10 sm:py-12 lg:grid-cols-12"
          >
            <h3 className="type-subtitle lg:col-span-4">{topic.title}</h3>
            <div className="lg:col-span-8">
              <p className="max-w-2xl text-lg leading-relaxed text-pretty">{topic.lead}</p>
              <dl className="mt-6 grid gap-x-10 gap-y-5 leading-relaxed sm:grid-cols-2">
                <Point term="Today">{topic.today}</Point>
                <Point term="With a smart contract">{topic.onChain}</Point>
              </dl>
              <Catch className="mt-5">{topic.catch}</Catch>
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
    <section aria-labelledby="real-estate" className="bg-surface">
      <div className="shell py-20 sm:py-28">
        <h3 id="real-estate" className="type-title max-w-2xl">
          House deeds, and why buyers pay for title insurance
        </h3>

        <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-12">
          <div className="space-y-5 text-lg leading-relaxed text-pretty text-muted lg:col-span-7">
            <p>
              Proving who owns a home in the United States means searching records spread across
              thousands of county offices. Some are digital, some are scanned paper, and few connect
              to each other. An old lien can go unnoticed. A forged deed can be recorded, because
              many offices file documents without confirming that the owner signed them.
            </p>
            <p>
              Buyers cover that uncertainty with title insurance. A smart contract could shrink the
              uncertainty. If the deed is an NFT, one token stands for one property, and every sale
              adds a permanent public entry to its history. Anyone could trace the chain of title in
              seconds, and an entry the owner never signed would be rejected.
            </p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-3xl font-medium tracking-tight sm:text-4xl">$2,000 to $4,000</p>
            <p className="mt-3 leading-relaxed text-muted">
              Rough cost of title insurance on a $400,000 home, using the commonly quoted 0.5% to 1%
              of the price. Rates vary by state and policy.
            </p>
          </div>
        </div>

        <ChainOfTitle />

        <h4 className="type-subtitle mt-16">How closing day could run through an escrow contract</h4>
        <ol className="mt-5 grid gap-x-10 md:grid-cols-3">
          {CLOSING.map((step) => (
            <li key={step.title} className="border-t border-line py-5">
              <p className="font-medium">{step.title}</p>
              <p className="mt-1 leading-relaxed text-pretty text-muted">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-x-14 gap-y-6 border-t border-line pt-8 lg:grid-cols-2">
          <p className="leading-relaxed text-pretty text-muted">
            <span className="font-medium text-ink">The payoff: </span>
            less searching and less risk left to insure, with fewer people to pay along the way.
            That is where closing costs would come down.
          </p>
          <Catch>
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
      className="shell grid items-center gap-x-16 gap-y-12 py-20 sm:py-28 lg:grid-cols-2"
    >
      <div>
        <h3 id="credentials" className="type-title">
          Diplomas an employer can check in seconds
        </h3>
        <p className="mt-5 text-lg leading-relaxed text-pretty text-muted">
          A university or licensing board sends the credential straight to the graduate&apos;s
          wallet. An employer looks it up without waiting on a registrar or taking a résumé at its
          word.
        </p>
        <p className="mt-4 leading-relaxed text-pretty text-muted">
          TicketPass already has the switch this needs. With transfers turned off, a token stays in
          the wallet it was issued to, so a degree could not be sold or lent. Only the issuer can
          create one, and an altered copy would not match the record.
        </p>
        <Catch className="mt-4">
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
    <figure>
      <div className="grid place-items-center rounded-2xl bg-surface p-5 sm:p-10">
        <div className="relative w-full overflow-hidden rounded-xl border border-line bg-white px-6 py-9 shadow-raised sm:px-9">
          <div className="rosette -top-24 -right-24 w-72 bg-accent/12" aria-hidden />
          <div className="relative">
            <p className="text-sm text-muted">Example State University</p>
            <p className="mt-6 text-2xl font-medium tracking-tight sm:text-3xl">
              Bachelor of Science
            </p>
            <p className="mt-1 text-muted">in Finance, with honors</p>
            <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 text-sm">
              <Field label="Held by" value="0x71C4…9A3e" mono />
              <Field label="Issued by" value="0xE5a0…0b41" mono />
              <Field label="Transferable" value="No" />
              <Field label="Revoked" value="No" />
            </dl>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-sm text-muted">
        A made-up example. This credential does not exist.
      </figcaption>
    </figure>
  );
}

function Field({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className={`mt-0.5 ${mono ? "font-mono text-[13px]" : ""}`}>{value}</dd>
    </div>
  );
}

/** Three agreements that boil down to "when this, then that". */
function Automations() {
  return (
    <section aria-labelledby="automations" className="bg-surface">
      <div className="shell pt-20 pb-12 sm:pt-28 sm:pb-16">
        <h3 id="automations" className="type-title max-w-2xl">
          Agreements that come down to one “when” and one “then”
        </h3>
        <div className="mt-10 sm:mt-12">
          {AUTOMATIONS.map((item) => (
            <article
              key={item.title}
              className="grid items-start gap-x-16 gap-y-6 border-t border-line py-10 sm:py-12 lg:grid-cols-2"
            >
              <div>
                <h4 className="type-subtitle">{item.title}</h4>
                <p className="mt-2 leading-relaxed text-pretty text-muted">{item.body}</p>
                <Catch className="mt-3">{item.catch}</Catch>
              </div>
              <dl className="divide-y divide-line rounded-xl border border-line bg-white px-5 leading-relaxed shadow-raised sm:px-6">
                <Clause term="When">{item.when}</Clause>
                <Clause term="Then">{item.then}</Clause>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Clause({ term, children }: { term: string; children: string }) {
  return (
    <div className="grid grid-cols-[3.5rem_1fr] gap-x-3 py-4 sm:py-5">
      <dt className="font-medium text-accent-hover">{term}</dt>
      <dd className="text-pretty">{children}</dd>
    </div>
  );
}

function Point({ term, children }: { term: string; children: string }) {
  return (
    <div>
      <dt className="font-medium">{term}</dt>
      <dd className="mt-1 text-pretty text-muted">{children}</dd>
    </div>
  );
}

/** What still stands in the way. Every use case on the page names one. */
function Catch({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <p className={`max-w-2xl leading-relaxed text-pretty text-muted ${className}`}>
      <span className="font-medium text-ink">The catch: </span>
      {children}
    </p>
  );
}
