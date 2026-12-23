const TOKEN =
  /(?<comment>\/\/.*$)|(?<string>"[^"]*")|(?<keyword>\b(?:struct|function|external|internal|override|if|for|revert|storage|memory|super)\b)|(?<type>\b(?:uint256|bool|address|EventConfig)\b)/g;

/** Dark enough to read on white and on the accent tint that marks a line. */
const TOKEN_STYLES: Record<string, string> = {
  comment: "text-[#5f6b7c]",
  string: "text-emerald-700",
  keyword: "text-accent-hover",
  type: "text-[#0b6a80]",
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
