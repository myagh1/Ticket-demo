type Link = { year: string; label: string; missing?: boolean };

const RECORDS: Link[] = [
  { year: "1987", label: "Deed on paper" },
  { year: "1999", label: "Deed, scanned" },
  { year: "2008", label: "Lien release never filed", missing: true },
  { year: "2016", label: "Deed, new system" },
  { year: "2027", label: "You buy, and insure the gap" },
];

const TOKEN: Link[] = [
  { year: "1987", label: "Minted to first owner" },
  { year: "1999", label: "Transferred" },
  { year: "2008", label: "Lien cleared" },
  { year: "2016", label: "Transferred" },
  { year: "2027", label: "You buy, history intact" },
];

/** The same made-up house, traced through paper records and through a deed token. */
export function ChainOfTitle() {
  return (
    <figure className="mt-14 sm:mt-16">
      <div className="grid gap-x-14 gap-y-12 rounded-2xl border border-line bg-white p-6 shadow-raised sm:p-10 md:grid-cols-2 lg:grid-cols-1">
        <Chain title="County records" links={RECORDS} />
        <Chain title="Deed token" links={TOKEN} accent />
      </div>
      <figcaption className="mt-4 text-sm text-muted">
        An imaginary house, drawn as if deed tokens had existed since 1987.
      </figcaption>
    </figure>
  );
}

function Chain({ title, links, accent = false }: { title: string; links: Link[]; accent?: boolean }) {
  return (
    <div className="gap-x-10 lg:grid lg:grid-cols-[9rem_1fr]">
      <p className="font-medium">{title}</p>
      <ol className="mt-5 lg:mt-1 lg:grid lg:grid-cols-5">
        {links.map(({ year, label, missing }, index) => {
          // A missing record breaks the line on both sides of it.
          const broken = missing || links[index + 1]?.missing;
          const line = broken
            ? "border-dashed border-[#c9ced8]"
            : accent
              ? "border-accent"
              : "border-[#aab1be]";
          return (
            <li key={year} className="relative pb-6 pl-8 last:pb-0 lg:pt-8 lg:pr-5 lg:pb-0 lg:pl-0">
              {index < links.length - 1 && (
                <span
                  className={`absolute top-3 left-[6px] h-full border-l-2 lg:top-[6px] lg:left-0 lg:h-0 lg:w-full lg:border-t-2 lg:border-l-0 ${line}`}
                  aria-hidden
                />
              )}
              <span
                className={`absolute top-1.5 left-0 size-3.5 rounded-full border-2 lg:top-0 ${
                  missing
                    ? "border-dashed border-[#aab1be] bg-white"
                    : accent
                      ? "border-accent bg-accent"
                      : "border-[#aab1be] bg-[#aab1be]"
                }`}
                aria-hidden
              />
              <span className="block text-sm text-muted tabular-nums">{year}</span>
              <span className="mt-0.5 block text-[15px] leading-snug text-pretty">{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
