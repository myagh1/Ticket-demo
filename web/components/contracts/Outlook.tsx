import type { ReactNode } from "react";

import { ChainOfTitle } from "@/components/contracts/ChainOfTitle";

const MARKETS = [
  {
    title: "Instant online payments and T+0 settlement",
    lead: "Most payments are a promise first and a transfer later. On a blockchain, the message that says “paid” is the payment.",
    detail:
      "When a card payment is approved online, the merchant has an authorization, and the money follows later, minus processing fees. Stocks work in a similar way. A trade is matched, a clearinghouse nets it against everyone else's trades, and cash and shares move the next business day. Until then, each side carries the risk that the other fails to deliver. T+0 means settling on the day of the trade itself.",
    today:
      "US stock trades settle one business day after the trade. Card sales often take a few days to reach the merchant, and weekends and bank holidays add to the wait.",
    onChain:
      "A digital dollar reaches the merchant in seconds, at any hour. In a trade, money and asset change hands in the same transaction. If one side fails, neither side moves.",
    catch:
      "Settling every trade instantly means funding every trade up front. Today's netting exists partly to avoid that. Instant payments are also hard to reverse, so refunds and fraud claims need their own process.",
  },
  {
    title: "Programmable escrow",
    lead: "Escrow pays a trusted third party to hold money until a condition is met. Code can do the holding when the condition can be checked.",
    detail:
      "Say a shop orders $5,000 of furniture from a maker it has never worked with. The shop doesn't want to pay first, and the maker doesn't want to ship first. With an escrow contract, the shop deposits the $5,000, and the maker can see it is there before building anything. Confirmed delivery releases the money. If the deadline passes with no delivery, the shop gets it back.",
    today: "An agent, bank, or law firm holds the funds, charges a fee, and releases them by hand.",
    onChain:
      "The contract holds the funds and releases them when both sides approve, a deadline passes, or a delivery is confirmed. Neither side can take the money early.",
    catch: "Code cannot judge whether work was done well. Disputes still need a person with authority.",
  },
  {
    title: "Tokenized financial assets",
    lead: "Funds, bonds, and private credit can be issued as tokens, with the ownership record and its rules in one place.",
    detail:
      "Take a bond that pays interest twice a year. As a token, its contract can keep the list of approved investors, refuse a sale to anyone who isn't on it, and pay each holder their share on the coupon date. The record of who owns the bond and the system that pays them are the same thing, so there is nothing to reconcile between them.",
    today:
      "Transfer agents, custodians, and brokers each keep their own books and spend effort reconciling them.",
    onChain:
      "One shared record can enforce who may hold the asset, pay out income, and let it be posted as collateral around the clock.",
    catch: "A token is only as good as the legal claim behind it. The issuer still has to honor it.",
  },
  {
    title: "Fraud-resistant event ticketing",
    lead: "This is the use case you can try here. Whether a ticket is genuine becomes a public fact that you can look up, so nobody has to judge a screenshot.",
    detail:
      "When a ticket changes hands, the record names the new owner and the seller no longer holds it. Selling the same ticket to a second person fails, because there is nothing left to send. The organizer also decides what resale looks like. TicketPass has a switch for each event that turns transfers off, which locks a ticket to its first owner.",
    today:
      "A PDF or barcode can be copied and sold twice, and a buyer finds out at the gate.",
    onChain:
      "Each ticket has one current owner that anyone can check, and the organizer can set the resale rules in code.",
    catch:
      "Venues must scan against the live record, and lost wallets need a recovery plan before this suits every fan.",
  },
];

const CLOSING = [
  {
    title: "The buyer funds escrow",
    body: "The purchase money, including the lender's share, goes into a contract that neither side can empty alone. The seller can see that it is there.",
  },
  {
    title: "The contract checks the title",
    body: "It confirms that the seller holds the deed token, recorded liens are cleared or will be paid from the sale, and everyone has signed.",
  },
  {
    title: "Deed and money swap",
    body: "Both move in one transaction, so the buyer is the owner on record the moment the seller is paid. If any check fails, the buyer's money and the seller's deed stay put.",
  },
];

const AUTOMATIONS = [
  {
    title: "Parametric insurance",
    when: "A verified data feed reports a flight three hours late, or a season's rainfall below the agreed level",
    then: "The policy pays the traveler or farmer at once, with no claim form",
    today:
      "An ordinary claim means forms, receipts, and an adjuster who decides what the loss was worth. A farmer can wait weeks for a payout that was needed at planting time.",
    body: "A parametric policy names a measurable event and a fixed payout instead. Nobody has to assess the damage or haggle over the amount. The premium pool sits in the contract, so policyholders can check that the money to pay them exists.",
    catch:
      "The payout follows the data, which may not match the actual loss. A bad feed or a poor trigger pays the wrong amount.",
  },
  {
    title: "Instant royalty splits for music and creators",
    when: "A song, patent license, or product sale clears",
    then: "Every contributor's share lands in the same second: say 50% to the artist, 30% to the producer, and 20% to the songwriter",
    today:
      "Royalties often arrive months later. The money passes through distributors, labels, and publishers, each with its own books and payment schedule, and a songwriter has little way to check the math.",
    body: "A contract can divide the money as it comes in. On a $100 sale with the split shown here, the artist gets $50, the producer $30, and the songwriter $20. The percentages are public, so everyone can see the deal they agreed to being followed.",
    catch: "It can only split money that reaches it. Sales made elsewhere still need honest reporting.",
  },
  {
    title: "Supply chain verification",
    when: "A handbag or a batch of medicine is scanned at each handoff",
    then: "A signed, time-stamped entry joins its history, which the buyer can read from factory to shelf. Arrival can also trigger payment to the supplier",
    today:
      "Goods pass through many companies that do not share a database, and may not trust each other's. Certificates and shipping papers travel as PDFs, which are easy to alter and slow to audit.",
    body: "Counterfeits thrive in the gaps between companies. A shared history that no single party can rewrite makes a gap obvious. In a recall, it also shows which stores received the bad batch.",
    catch:
      "The blockchain protects the record and can't protect the box. Someone must still report honestly what is inside, and the tag on the product must be hard to copy or swap.",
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
              <p className="mt-4 max-w-2xl leading-relaxed text-pretty text-muted">{topic.detail}</p>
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
              many offices file documents without confirming that the owner signed them. A thief who
              gets one on file can then try to sell the house or borrow against it.
            </p>
            <p>
              That is why buyers pay for title insurance. Before closing, a title company searches
              the old records. The policy then covers what the search missed, such as a forged
              signature, an unknown heir, or a contractor&apos;s unpaid lien. The buyer typically
              pays for it once, at closing, and a mortgage lender usually requires a separate policy
              of its own. The fee is the price of records that nobody can fully vouch for.
            </p>
            <p>
              A smart contract goes after the uncertainty itself. If the deed is an NFT, one token
              stands for one property, and every sale adds a permanent, public link to its history.
              Liens can be recorded against the same token, so a buyer sees them before making an
              offer. Anyone can trace the chain of title in seconds, and a transfer the owner never
              signed is rejected instead of filed.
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
        <p className="mt-3 max-w-2xl leading-relaxed text-pretty text-muted">
          At a typical closing today, an escrow or title agent collects the buyer&apos;s money, the
          loan documents, and the signed deed, then releases each one by hand. The deed is recorded
          afterward, which leaves a gap between paying for the house and being its owner on record.
          An escrow contract can close that gap.
        </p>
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
            less searching, fewer middlemen, and far less risk left to insure. That is where the
            closing costs come down. Title insurance could shrink to cover what the chain can&apos;t
            see, instead of a century of paper.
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
        <p className="mt-5 leading-relaxed text-pretty text-muted">
          Checking a degree today means contacting the registrar or paying a verification service,
          and the answer can take days. Some employers skip it, which is what a fake diploma or an
          inflated résumé counts on.
        </p>
        <p className="mt-4 text-lg leading-relaxed text-pretty">
          A university or licensing board issues the credential straight to the graduate&apos;s
          wallet. An employer checks it in seconds, without waiting on a registrar or taking a résumé
          at its word. The same goes for a nursing license or a CPA certificate, and the record still
          works if the school closes.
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
            <p className="font-medium">University of Florida</p>
            <p className="mt-0.5 text-sm text-muted">Warrington College of Business</p>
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
        A made-up example for illustration. The university did not issue this credential.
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
                <p className="mt-2 leading-relaxed text-pretty text-muted">{item.today}</p>
                <p className="mt-3 leading-relaxed text-pretty text-muted">{item.body}</p>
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
