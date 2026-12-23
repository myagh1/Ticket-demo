const TOKEN =
  /(?<comment>\/\/.*$)|(?<string>"[^"]*")|(?<keyword>\b(?:struct|function|external|internal|override|if|for|revert|storage|memory|super)\b)|(?<type>\b(?:uint256|bool|address|EventConfig)\b)/g;

/** Colors for a charcoal background. */
const TOKEN_STYLES: Record<string, string> = {
  comment: "text-canvas/60",
  string: "text-emerald-300",
  keyword: "text-accent-light",
  type: "text-[#e6c48f]",
};

/** Just enough Solidity highlighting for the excerpts on this site. */
export function highlight(line: string) {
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
