"use client";

import { useState } from "react";

import { CodeLine } from "@/components/contracts/SourceLines";
import type { Excerpt, Note } from "@/lib/contractWalkthrough";

const covers = ({ lines: [first, last] }: Note, line: number) => line >= first && line <= last;

const lineLabel = ([first, last]: Note["lines"]) =>
  first === last ? `Line ${first}` : `Lines ${first} to ${last}`;

/** Real source on one side, plain English on the other. Selecting a note marks its lines. */
export function AnnotatedCode({ title, summary, startLine, code, notes }: Excerpt) {
  const [selected, setSelected] = useState(0);

  return (
    <article className="grid items-start gap-x-12 gap-y-8 border-t border-line py-10 sm:py-14 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h3 className="type-subtitle">{title}</h3>
        <p className="mt-2 leading-relaxed text-pretty text-muted">{summary}</p>
        <ul className="mt-6">
          {notes.map((note, index) => (
            <li key={note.lines[0]}>
              <button
                type="button"
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(index)}
                className="group w-full border-l-2 border-line py-2.5 pl-4 text-left text-[15px] leading-relaxed transition-colors aria-pressed:border-accent"
              >
                <span className="block text-[13px] text-muted transition-colors group-aria-pressed:text-accent-hover">
                  {lineLabel(note.lines)}
                </span>
                <span className="mt-0.5 block text-pretty">{note.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <pre className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white py-6 font-mono text-xs leading-[1.8] shadow-raised sm:py-8 sm:text-[13px] lg:col-span-7">
        <code>
          {code.split("\n").map((line, index) => (
            <CodeLine
              key={startLine + index}
              number={startLine + index}
              line={line}
              marked={covers(notes[selected], startLine + index)}
            />
          ))}
        </code>
      </pre>
    </article>
  );
}
