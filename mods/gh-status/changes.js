// What changed between two looks at a repo's sections: rows to mark unseen, and what to notify.
// A snapshot is { [item key]: status }, small enough for localStorage.

const items = (groups) => groups.flatMap(([, list]) => list);

export const snapshot = (groups) => Object.fromEntries(items(groups).map((i) => [i.key, i.status]));

// keys of rows that are new or whose status moved; nothing on a first look
export function unseen(prev, groups) {
  if (!prev) return new Set();
  return new Set(items(groups).filter((i) => prev[i.key] !== i.status).map((i) => i.key));
}

// notifications for your own rows: a pull request's checks finishing, a run failing.
// Polls are minutes apart, so any move to pass or fail counts, not only one from pending.
export function alerts(prev, groups) {
  if (!prev) return [];
  const out = [];
  for (const i of items(groups)) {
    if (!i.mine) continue;
    const was = prev[i.key];
    if (i.kind === "pr" && was && was !== i.status && (i.status === "pass" || i.status === "fail"))
      out.push({ title: i.status === "pass" ? "Checks passed" : "Checks failed", body: i.title, level: i.status === "pass" ? "success" : "error" });
    else if (i.kind === "run" && i.status === "fail" && was !== "fail") out.push({ title: "Run failed", body: `${i.title} · ${i.branch}`, level: "error" });
  }
  return out;
}
