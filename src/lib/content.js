import modules from "../data/modules.json";
import examples from "../data/examples.json";
import cheatsheet from "../data/cheatsheet.json";
import glossary from "../data/glossary.json";
import axes from "../data/axes.json";

export { modules, examples, cheatsheet, glossary, axes };

const glossaryById = new Map(glossary.map((g) => [g.id, g]));
const moduleById = new Map(modules.map((m) => [m.id, m]));
const moduleBySlug = new Map(modules.map((m) => [m.slug, m]));
const axisById = new Map(axes.map((a) => [a.id, a]));

export function getGlossaryTerm(id) {
  return glossaryById.get(id);
}
export function getModule(idOrSlug) {
  return moduleById.get(idOrSlug) || moduleBySlug.get(idOrSlug);
}
export function getAxis(id) {
  return axisById.get(id);
}
export function axisBadgeClass(axisId) {
  const idx = axes.findIndex((a) => a.id === axisId);
  return `badge-axis${idx + 1}`;
}
export function examplesForModule(moduleId) {
  return examples.filter((e) => e.moduleId === moduleId);
}
export function conceptsFlat() {
  const out = [];
  for (const m of modules) {
    for (const c of m.concepts) {
      out.push({ ...c, moduleId: m.id, moduleTitle: m.title, moduleSlug: m.slug });
    }
  }
  return out;
}

/** Build a flat search index used by the client-side search dialog. */
export function buildSearchIndex() {
  const index = [];
  for (const m of modules) {
    index.push({
      type: "Concept module",
      title: m.title,
      url: `/concepts/${m.slug}/`,
      snippet: m.oneLiner,
      text: [m.title, m.oneLiner, ...m.concepts.map((c) => `${c.term} ${c.plain} ${c.technical}`)].join(" "),
    });
    for (const c of m.concepts) {
      index.push({
        type: "Concept",
        title: c.term,
        url: `/concepts/${m.slug}/#${c.id}`,
        snippet: c.plain.slice(0, 140),
        text: `${c.term} ${c.plain} ${c.technical} ${c.why}`,
      });
    }
  }
  for (const e of examples) {
    index.push({
      type: "Worked example",
      title: `#${e.number} · ${e.title}`,
      url: `/examples/#${e.id}`,
      snippet: e.situation.slice(0, 140),
      text: `${e.title} ${e.situation} ${e.approach} ${e.why} ${e.takeaway}`,
    });
  }
  for (const g of glossary) {
    index.push({
      type: "Glossary",
      title: g.term,
      url: `/glossary/#${g.id}`,
      snippet: g.plain,
      text: `${g.term} ${g.plain} ${g.technical}`,
    });
  }
  for (const c of cheatsheet) {
    index.push({
      type: "Cheat sheet",
      title: c.trigger,
      url: `/cheatsheet/#${c.id}`,
      snippet: c.approach,
      text: `${c.trigger} ${c.approach}`,
    });
  }
  return index;
}
