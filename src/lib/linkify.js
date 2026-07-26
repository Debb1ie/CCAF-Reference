import glossary from "../data/glossary.json";

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function buildPattern(term) {
  const escaped = escapeRegex(term);
  const startsWord = /^\w/.test(term);
  const endsWord = /\w$/.test(term);
  return new RegExp((startsWord ? "\\b" : "") + escaped + (endsWord ? "\\b" : ""), "i");
}

const terms = [...glossary].sort((a, b) => b.term.length - a.term.length);

/**
 * Wraps the first mention of each glossary term found in `text` with a
 * tooltip-carrying anchor, returning an HTML string (use with set:html).
 * @param {string} text
 * @param {{ excludeId?: string, only?: string[] }} [opts]
 */
export function linkify(text, opts = {}) {
  const claimed = []; // {start, end, entry}
  for (const entry of terms) {
    if (opts.excludeId && entry.id === opts.excludeId) continue;
    if (opts.only && !opts.only.includes(entry.id)) continue;
    const re = buildPattern(entry.term);
    const match = re.exec(text);
    if (!match) continue;
    const start = match.index;
    const end = start + match[0].length;
    const overlaps = claimed.some((c) => start < c.end && end > c.start);
    if (!overlaps) claimed.push({ start, end, entry, matched: match[0] });
  }
  claimed.sort((a, b) => a.start - b.start);

  let out = "";
  let cursor = 0;
  for (const c of claimed) {
    out += escapeHtml(text.slice(cursor, c.start));
    const defPlain = escapeHtml(c.entry.plain);
    const defTech = escapeHtml(c.entry.technical);
    out += `<a class="gloss-term" href="/glossary/#${c.entry.id}" tabindex="0" data-def-plain="${defPlain}" data-def-tech="${defTech}">${escapeHtml(
      c.matched
    )}</a>`;
    cursor = c.end;
  }
  out += escapeHtml(text.slice(cursor));
  return out;
}
