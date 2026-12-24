// The panel's rows from its sections: a part per kind, section headers, items and show more/less.
import { ELSEWHERE, NO_FORGE, NO_REMOTE, rank } from "./util.js";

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
// expanded: the labels showing all their items; filter: text a row's title, branch or author holds
// (matches all show); branch: its rows float to the top of their section, marked here
export function entries(groups, sort, expanded, { filter = "", branch = null } = {}) {
  const q = filter.trim().toLowerCase();
  const match = (i) => !q || [i.title, i.branch, i.author].some((s) => s?.toLowerCase().includes(q));
  const out = [];
  for (const [kind, title, icon] of PARTS) {
    const sections = groups.filter(([, items]) => items[0]?.kind === kind)
      .map(([label, items]) => [label, items.filter(match)]).filter(([, items]) => items.length);
    if (!sections.length) continue;
    out.push({ type: "part", kind, title, icon, count: sections.reduce((n, [, items]) => n + items.length, 0), first: !out.length });
    for (const [label, items] of sections) {
      const ordered = kind === "pr" ? [...items].sort(sorters[sort]) : items;
      const sorted = branch ? [...ordered.filter((i) => i.branch === branch), ...ordered.filter((i) => i.branch !== branch)] : ordered;
      const open = Boolean(q) || expanded.has(label);
      out.push({ type: "header", label, count: items.length });
      for (const item of open ? sorted : sorted.slice(0, MAX_ROWS)) out.push({ type: "item", item, here: Boolean(branch) && item.branch === branch });
      if (!q && sorted.length > MAX_ROWS) out.push({ type: "more", label, open, hidden: sorted.length - MAX_ROWS });
    }
  }
  return out;
}

const hints = {
  [NO_FORGE]: `${NO_FORGE}. The panel reads origin: github.com through gh, or a Forgejo host signed in with fj auth login.`,
  [NO_REMOTE]: `${NO_REMOTE}. Add one (git remote add origin <url>) on GitHub or a Forgejo host fj is signed in to.`,
  [ELSEWHERE]: `${ELSEWHERE}. The panel reads repos on this one only.`,
  "Not a git repo": "Not a git repo. Focus a terminal inside one to see its pull requests and runs.",
  "forgejo-cli isn't signed in": "forgejo-cli isn't signed in. Run fj auth login, then r.",
};

// what an empty list says, and whether it's a failure worth colouring
export function emptyState({ error, data, filter }) {
  if (error) return { text: hints[error] ?? error, alarm: !hints[error] };
  if (!data) return { text: "No folder. Focus a terminal in a git repo.", alarm: false };
  if (filter) return { text: `Nothing matches "${filter}". Esc clears the filter.`, alarm: false };
  return { text: "Nothing open. New pull requests and Actions runs show here; r reloads.", alarm: false };
}
