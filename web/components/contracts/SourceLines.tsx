import { highlight } from "@/components/contracts/highlight";
import { EXCERPTS } from "@/lib/contractWalkthrough";

/** A few lines of the real contract in a white panel. */
export function SourceLines({
  excerptId,
  first,
  last,
}: {
  excerptId: string;
  first: number;
  last: number;
}) {
  const excerpt = EXCERPTS.find(({ id }) => id === excerptId)!;
  const lines = excerpt.code
    .split("\n")
    .slice(first - excerpt.startLine, last - excerpt.startLine + 1);

  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-white shadow-raised">
      <pre className="overflow-hidden py-6 font-mono text-xs leading-[1.8] sm:py-8 sm:text-[13px]">
        <code>
          {lines.map((line, index) => (
            <CodeLine key={first + index} number={first + index} line={line} />
          ))}
        </code>
      </pre>
      <figcaption className="border-t border-line px-5 py-3 text-[13px] text-muted sm:px-6">
        TicketPass.sol, lines {first} to {last}
      </figcaption>
    </figure>
  );
}

/** One numbered line. Long lines wrap with a hanging indent instead of hiding behind a scrollbar. */
export function CodeLine({
  number,
  line,
  marked = false,
}: {
  number: number;
  line: string;
  marked?: boolean;
}) {
  const indent = line.length - line.trimStart().length;
  return (
    <span
      className={`flex border-l-2 pr-5 transition-colors ${marked ? "border-accent bg-accent-soft" : "border-transparent"}`}
    >
      <span
        className="w-12 shrink-0 pr-4 text-right text-[#8a93a3] select-none sm:w-16"
        aria-hidden
      >
        {number}
      </span>
      <span
        className="min-w-0 flex-1 wrap-anywhere whitespace-pre-wrap"
        style={{ paddingLeft: `${indent + 4}ch`, textIndent: "-4ch" }}
      >
        {highlight(line.trimStart())}
        {"\n"}
      </span>
    </span>
  );
}
