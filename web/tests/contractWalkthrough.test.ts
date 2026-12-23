import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { EXCERPTS } from "@/lib/contractWalkthrough";

const source = readFileSync(
  new URL("../../contracts/src/TicketPass.sol", import.meta.url),
  "utf8",
).split(/\r?\n/);

describe("contract walkthrough", () => {
  it.each(EXCERPTS)("$id matches TicketPass.sol", ({ startLine, code, notes }) => {
    const lines = code.split("\n");
    const endLine = startLine + lines.length - 1;
    const original = source.slice(startLine - 1, endLine).map((line) => line.replace(/^ {4}/, ""));

    expect(lines).toEqual(original);
    for (const { lines: [first, last] } of notes) {
      expect(first).toBeGreaterThanOrEqual(startLine);
      expect(last).toBeGreaterThanOrEqual(first);
      expect(last).toBeLessThanOrEqual(endLine);
    }
  });
});
