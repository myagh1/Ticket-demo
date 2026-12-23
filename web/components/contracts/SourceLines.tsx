import { highlight } from "@/components/contracts/highlight";
import { EXCERPTS } from "@/lib/contractWalkthrough";

/** A few lines of the real contract on a charcoal panel. */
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
    <figure className="shadow-raised">
      <pre className="band overflow-hidden rounded-t-[3px] py-7 pr-5 font-mono text-xs leading-[1.8] sm:py-9 sm:text-[13px]">
        <code>
          {lines.map((line, index) => (
            <CodeLine key={first + index} number={first + index} line={line} />
          ))}
        </code>
      </pre>
      <figcaption className="rounded-b-[3px] border border-t-0 border-line bg-canvas px-5 py-3 font-mono text-xs text-muted">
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
      className={`flex border-l-2 pr-5 transition-colors ${marked ? "border-accent-light bg-canvas/12" : "border-transparent"}`}
    >
      <span
        className="w-12 shrink-0 pr-4 text-right text-canvas/45 select-none sm:w-16"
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
