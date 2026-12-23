"use client";

import { useState } from "react";

import type { Excerpt, Note } from "@/lib/contractWalkthrough";

const TOKEN =
  /(?<comment>\/\/.*$)|(?<string>"[^"]*")|(?<keyword>\b(?:struct|function|external|internal|override|if|for|revert|storage|memory|super)\b)|(?<type>\b(?:uint256|bool|address|EventConfig)\b)/g;

const TOKEN_STYLES: Record<string, string> = {
  comment: "text-muted",
  string: "text-emerald-700",
  keyword: "text-accent",
  type: "text-[#7a4a12]",
};

/** Just enough Solidity highlighting for the excerpts on this page. */
function highlight(line: string) {
  const parts = [];
  let end = 0;
  for (const match of line.matchAll(TOKEN)) {
    const kind = Object.keys(TOKEN_STYLES).find((name) => match.groups?.[name]);
    parts.push(line.slice(end, match.index));
    parts.push(
      <span key={match.index} className={kind && TOKEN_STYLES[kind]}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  parts.push(line.slice(end));
  return parts;
}

const covers = ({ lines: [first, last] }: Note, line: number) => line >= first && line <= last;

const lineLabel = ([first, last]: Note["lines"]) =>
  first === last ? `Line ${first}` : `Lines ${first}–${last}`;

/** Real source on one side, plain English on the other. Selecting a note marks its lines. */
export function AnnotatedCode({ title, summary, startLine, code, notes }: Excerpt) {
  const [selected, setSelected] = useState(0);

  return (
    <article className="grid border-t border-line lg:grid-cols-12">
      <div className="px-5 py-10 sm:px-10 sm:py-12 lg:col-span-5">
        <h3 className="type-heading">{title}</h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-pretty text-muted">{summary}</p>
        <ul className="mt-6 border-t border-line">
          {notes.map((note, index) => (
            <li key={note.lines[0]} className="border-b border-line">
              <button
                type="button"
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(index)}
                className="group w-full py-3.5 text-left text-sm leading-relaxed"
              >
                <span className="block text-[13px] text-muted transition-colors group-aria-pressed:font-medium group-aria-pressed:text-accent">
                  {lineLabel(note.lines)}
                </span>
                <span className="mt-0.5 block text-pretty">{note.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <pre className="min-w-0 border-t border-line bg-white py-8 font-mono text-xs [font-variant-ligatures:none] leading-[1.75] sm:text-[13px] lg:col-span-7 lg:border-t-0 lg:border-l lg:py-12">
        <code>
          {code.split("\n").map((line, index) => {
            const number = startLine + index;
            const indent = line.length - line.trimStart().length;
            return (
              <span
                key={number}
                className={`flex border-l-2 pr-5 transition-colors sm:pr-8 ${covers(notes[selected], number) ? "border-accent bg-accent-soft" : "border-transparent"}`}
              >
                <span className="w-12 shrink-0 pr-4 text-right text-[#8b93a1] select-none sm:w-16" aria-hidden>
                  {number}
                </span>
                {/* Long lines wrap with a hanging indent instead of hiding behind a scrollbar. */}
                <span
                  className="min-w-0 flex-1 wrap-anywhere whitespace-pre-wrap"
                  style={{ paddingLeft: `${indent + 4}ch`, textIndent: "-4ch" }}
                >
                  {highlight(line.trimStart())}
                  {"\n"}
                </span>
              </span>
            );
          })}
        </code>
      </pre>
    </article>
  );
}
