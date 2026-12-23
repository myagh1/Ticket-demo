"use client";

import { useState } from "react";

import { CodeLine } from "@/components/contracts/SourceLines";
import type { Excerpt, Note } from "@/lib/contractWalkthrough";

const covers = ({ lines: [first, last] }: Note, line: number) => line >= first && line <= last;

const lineLabel = ([first, last]: Note["lines"]) =>
  first === last ? `Line ${first}` : `Lines ${first}–${last}`;

/** Real source on one side, plain English on the other. Selecting a note marks its lines. */
export function AnnotatedCode({ title, summary, startLine, code, notes }: Excerpt) {
  const [selected, setSelected] = useState(0);

  return (
    <article className="grid items-start gap-x-14 gap-y-8 border-t border-line py-12 sm:py-16 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h3 className="type-subtitle">{title}</h3>
        <p className="mt-3 leading-relaxed text-pretty text-muted">{summary}</p>
        <ul className="mt-6">
          {notes.map((note, index) => (
            <li key={note.lines[0]}>
              <button
                type="button"
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(index)}
                className="group w-full border-l-2 border-line py-2.5 pl-4 text-left text-sm leading-relaxed transition-colors aria-pressed:border-accent"
              >
                <span className="block font-mono text-xs text-muted transition-colors group-aria-pressed:text-accent">
                  {lineLabel(note.lines)}
                </span>
                <span className="mt-1 block text-pretty">{note.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <pre className="band min-w-0 rounded-[3px] py-8 font-mono text-xs leading-[1.8] shadow-raised sm:py-10 sm:text-[13px] lg:col-span-7">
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
