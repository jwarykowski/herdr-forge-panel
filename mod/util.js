// Shared helpers: no herdr or gpui imports, so tests load this in plain node.

export const NO_FORGE = "No GitHub or Forgejo remote";
export const FAILED = ["FAILURE", "TIMED_OUT", "CANCELLED", "ACTION_REQUIRED", "STARTUP_FAILURE", "ERROR"];
export const rank = { fail: 0, pending: 1, pass: 2, none: 3 };
export const statusGlyph = { fail: "✕", pass: "✓", pending: "◐", none: "·" };

export function age(iso, now = Date.now()) {
  const s = Math.max(0, (now - Date.parse(iso)) / 1000);
  return s < 60 ? `${Math.floor(s)}s` : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : `${Math.floor(s / 86400)}d`;
}

export const updatedAgo = (at, now = Date.now()) => (now - at < 60000 ? "just now" : `${age(new Date(at).toISOString(), now)} ago`);

// the worst of several statuses: fail, then pending, then pass
export const worst = (statuses) => statuses.reduce((w, s) => (rank[s] < rank[w] ? s : w), "none");

// a line for a pull request's checks, from their statuses
export function summary(statuses) {
  const n = (s) => statuses.filter((x) => x === s).length, pass = n("pass"), fail = n("fail"), pending = n("pending");
  return {
    status: worst(statuses),
    text: fail ? `${fail} failing` : pending ? `${pass}/${pass + pending} …` : pass ? `${pass} ✓` : "no checks",
  };
}

// a GitHub run or job from its status and conclusion
export const runStatus = (status, conclusion) =>
  status !== "completed" ? "pending" : conclusion === "success" ? "pass" : FAILED.includes(String(conclusion).toUpperCase()) ? "fail" : "none";

// git@host:o/r.git, ssh://git@host:22/o/r.git, https://host/o/r(.git)
export function parseRemote(url) {
  const m = /^(?:[a-z+]+:\/\/)?(?:[^@/]+@)?([^/:]+)(?::\d+)?[:/](.+?)(?:\.git)?\/?$/.exec(url.trim());
  return m ? { host: m[1], path: m[2] } : null;
}

// newest run per workflow and branch (runs arrive newest first)
export const latest = (runs) => runs.filter((r, i) => runs.findIndex((o) => o.workflow === r.workflow && o.branch === r.branch) === i);
