// The panel's rows from its sections: a part per kind, section headers, items and show more/less.
import { rank } from "./util.js";

export const MAX_ROWS = 5;
export const SORTS = ["attention", "updated", "number"];
export const PARTS = [["pr", "Pull requests", "git-pull-request"], ["run", "Actions", "workflow"]];

const sorters = {
  attention: (a, b) => rank[a.status] - rank[b.status] || b.updated.localeCompare(a.updated),
  updated: (a, b) => b.updated.localeCompare(a.updated),
  number: (a, b) => Number(b.id) - Number(a.id),
};

export const nextSort = (sort) => SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length];

// groups: [[label, items]]; sort orders pull requests only (runs stay newest first);
// expanded: the labels showing all their items
export function entries(groups, sort, expanded) {
  const out = [];
  for (const [kind, title, icon] of PARTS) {
    const sections = groups.filter(([, items]) => items[0]?.kind === kind);
    if (!sections.length) continue;
    out.push({ type: "part", kind, title, icon, count: sections.reduce((n, [, items]) => n + items.length, 0), first: !out.length });
    for (const [label, items] of sections) {
      const sorted = kind === "pr" ? [...items].sort(sorters[sort]) : items;
      const open = expanded.has(label);
      out.push({ type: "header", label, count: items.length });
      for (const item of open ? sorted : sorted.slice(0, MAX_ROWS)) out.push({ type: "item", item });
      if (sorted.length > MAX_ROWS) out.push({ type: "more", label, open, hidden: sorted.length - MAX_ROWS });
    }
  }
  return out;
}
