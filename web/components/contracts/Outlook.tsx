import { gutter } from "@/components/layout";

const TOPICS = [
  {
    title: "Instant payments and T+0 settlement",
    lead: "Most payments are a promise first and a transfer later. On a blockchain, the message that says “paid” is the payment.",
    today:
      "US stock trades settle one business day after the trade. Card sales often take a few days to reach the merchant.",
    onChain:
      "Money and asset change hands in the same transaction, in seconds, at any hour. If one side fails, neither side moves.",
    caveat:
      "Settling every trade instantly means funding every trade up front. Today's netting exists partly to avoid that.",
  },
  {
    title: "Programmable escrow",
    lead: "Escrow pays a trusted third party to hold money until a condition is met. Code can do the holding when the condition can be checked.",
    today: "An agent, bank, or law firm holds the funds, charges a fee, and releases them by hand.",
    onChain:
      "The contract holds the funds and releases them when both sides approve, a deadline passes, or a delivery is confirmed.",
    caveat: "Code cannot judge whether work was done well. Disputes still need a person with authority.",
  },
  {
    title: "Tokenized financial assets",
    lead: "Funds, bonds, and private credit can be issued as tokens, with the ownership record and its rules in one place.",
    today:
      "Transfer agents, custodians, and brokers each keep their own books and spend effort reconciling them.",
    onChain:
      "One shared record can enforce who may hold the asset, pay out income, and accept it as collateral around the clock.",
    caveat: "A token is only as good as the legal claim behind it. The issuer still has to honor it.",
  },
  {
    title: "Supply-chain verification",
    lead: "Goods pass through many companies that do not share a database, and may not trust each other's.",
    today: "Certificates and shipping papers travel as PDFs, which are easy to alter and slow to audit.",
    onChain:
      "Each handoff is signed and time-stamped on a record no single party can rewrite, and it can trigger payment on arrival.",
    caveat:
      "The blockchain protects the record, not the box. Someone must still report honestly what is inside.",
  },
  {
    title: "Fraud-resistant event ticketing",
    lead: "The use case you can try here. A ticket's authenticity becomes a public fact, not a judgment about a screenshot.",
    today: "A PDF or barcode can be copied and sold twice, and a buyer finds out at the gate.",
    onChain:
      "Each ticket has one current owner that anyone can check, and the organizer can set the resale rules in code.",
    caveat:
      "Venues must scan against the live record, and lost wallets need a recovery plan before this suits every fan.",
  },
];

export function Outlook() {
  return TOPICS.map(({ title, lead, today, onChain, caveat }) => (
    <article
      key={title}
      className={`grid gap-x-12 gap-y-6 border-t border-line py-10 sm:py-14 lg:grid-cols-12 ${gutter}`}
    >
      <h3 className="text-2xl leading-tight font-[560] tracking-[-0.022em] text-balance lg:col-span-4">
        {title}
      </h3>
      <div className="lg:col-span-8">
        <p className="max-w-2xl text-lg leading-relaxed text-pretty">{lead}</p>
        <dl className="mt-7 grid gap-x-10 gap-y-6 text-[15px] leading-relaxed sm:grid-cols-2">
          <Point term="Today">{today}</Point>
          <Point term="With a smart contract">{onChain}</Point>
          <div className="border-t border-line pt-4 sm:col-span-2">
            <dt className="inline font-medium">The catch: </dt>
            <dd className="inline text-muted">{caveat}</dd>
          </div>
        </dl>
      </div>
    </article>
  ));
}

function Point({ term, children }: { term: string; children: string }) {
  return (
    <div>
      <dt className="font-medium">{term}</dt>
      <dd className="mt-1 text-pretty text-muted">{children}</dd>
    </div>
  );
}
