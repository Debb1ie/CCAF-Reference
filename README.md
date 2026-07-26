# CCAF Reference — an unofficial Claude Code / agent-building explainer

A static reference site that explains the concepts behind building well with Claude Code, the
Claude Agent SDK, and the Claude API — CLAUDE.md and hooks, MCP tool design, agentic loops,
structured extraction, and more.

It's built from a third-party study guide (sometimes called "CCAF" prep material) but is
**reframed as a pure explainer, not a quiz**: there are no questions to answer and nothing is
hidden. Every concept and every worked example is fully expanded, all the time. "CCAF" is
informal study-guide terminology — this is **not** an official Anthropic product or
certification. See the disclaimer in the footer of every page.

## What's here

| Page | What it does |
| --- | --- |
| `/` (Home) | The five recurring decision axes, and links into everything else. |
| `/concepts/` | Six teaching sections (one meta-overview + five concept modules), each concept with a plain-language explanation and a technical explanation. |
| `/cheatsheet/` | A filterable "if you see this → do that" decision table. |
| `/examples/` | 58 unique worked reference scenarios (the source guide's two duplicate pairs, numbered 9/10 and 48/49, are merged into one entry each), filterable by module or decision axis. |
| `/glossary/` | Every defined term, plain and technical definitions side by side. |

**Reading modes.** The "Plain language / Technical" toggle in the header applies site-wide and
is remembered (via `localStorage`) across page loads. Plain mode is written for a
non-technical reader (PM, support lead, ops owner); technical mode uses precise terminology
(file paths, API field names, exact mechanism names). Any technical term used inline —
underlined with a dotted line — has a hover/focus tooltip with its definition, driven by pure
CSS (`attr()` + `::after`), so it works with no JavaScript.

**Theme.** A separate light/dark toggle (top right) overrides the visitor's OS preference;
without a click, the site follows `prefers-color-scheme` automatically.

**Search.** Press `/` anywhere (or click "Search the guide") to fuzzy-search across concepts,
worked examples, cheat-sheet rows, and glossary terms. It's a small client-side index built at
build time — no backend, no external service.

## Editing content

All content lives in plain JSON under `src/data/`, separate from the page templates:

- `src/data/axes.json` — the five decision axes (used for tagging and the Home page legend).
- `src/data/modules.json` — the six teaching sections. Each module has an array of `concepts`,
  and each concept has `plain`, `technical`, `why`, a `confidence` level
  (`confirmed` / `per-guide` / `needs-verification`), optional `guideNote` (flags anything
  where the guide's wording doesn't quite match current official docs), and `officialLinks`.
- `src/data/examples.json` — the 58 worked examples. Each has `situation`, `approach`, `why`,
  `weakerAlternatives` (an array of `{approach, reason}` — these are always shown, never
  hidden), `takeaway`, plus `moduleId`, `axisTags`, and `conceptTags` (glossary term ids) used
  for filtering and for the inline tooltip auto-linker.
- `src/data/cheatsheet.json` — the cheat-sheet rows (`trigger` → `approach`).
- `src/data/glossary.json` — every glossary term, with `plain` and `technical` definitions.

To add or edit anything, edit the relevant JSON file and rebuild — there's no database and no
CMS. IDs matter: `conceptTags` / `moduleIds` / `axisTags` reference the `id` fields in the other
data files, and glossary ids are also used as anchor links (`/glossary/#id`).

### How the tooltip auto-linker works

Because JSON strings can't embed components, `src/lib/linkify.js` scans a block of prose at
build time for the longest matching glossary terms, wraps the **first** mention of each
matched term in a tooltip-carrying `<a>` (skipping the term's own glossary id, where relevant,
so a definition never links to itself), and returns HTML rendered with Astro's `set:html`.
Pass `{ only: [...] }` to restrict matching to a specific set of glossary ids (used on worked
examples, scoped to that example's `conceptTags`, so unrelated terms elsewhere in the glossary
don't get linked).

### Confidence badges on concepts

Every concept in `src/data/modules.json` carries a `confidence` field:

- **`confirmed`** — cross-checked against current official Anthropic documentation
  (docs.claude.com / support.claude.com) during this site's construction.
- **`per-guide`** — reflects the study guide's framing; a reasonable, uncontradicted
  description of behavior/judgment, but not a specific product claim that was independently
  verified word-for-word.
- **`needs-verification`** — the guide's exact terminology or specifics (e.g. an exact flag
  name) could not be fully confirmed; a `guideNote` on that concept explains what's uncertain
  and why. Treat these as directionally correct but double-check the literal syntax before
  relying on it.

Product surfaces change over time — if you're updating this content later, it's worth
re-checking `needs-verification` and even `per-guide` entries against current docs.

## Running it

```sh
npm install
npm run dev       # http://localhost:4321, with hot reload
npm run build     # outputs static HTML/CSS/JS to ./dist/
npm run preview   # serve the production build locally to sanity-check before deploying
```

No environment variables, no backend, no database. `dist/` is plain static output — deploy it
to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3, etc.) by pointing the
host at that folder.

## Stack

Plain Astro (static output, zero client-side framework) + hand-written CSS (design tokens in
`src/styles/global.css`, supporting both `prefers-color-scheme` and a manual override via
`data-theme`). All interactivity (mode toggle, theme toggle, search, cheat-sheet/example
filters) is small vanilla-JS `<script>` blocks scoped to the component that needs them — no
React/Vue/Svelte, no client-side router, no build step beyond Astro's own.
