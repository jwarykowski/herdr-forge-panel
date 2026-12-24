// Shared helpers: no herdr or gpui imports, so tests load this in plain node.

export const NO_FORGE = "No GitHub or Forgejo remote";
export const NO_REMOTE = "No origin remote";
export const ELSEWHERE = "This terminal is on another machine";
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

// git@host:o/r.git, ssh://git@host:22/o/r.git, https://host/o/r(.git); an https port is part of the host,
// an ssh one says nothing about the API's, and ssh.github.com is GitHub's ssh over 443
export function parseRemote(url) {
  const m = /^(?:([a-z+]+):\/\/)?(?:[^@/]+@)?([^/:]+)(:\d+)?[:/](.+?)(?:\.git)?\/?$/.exec(url.trim());
  if (!m) return null;
  const host = m[2] === "ssh.github.com" ? "github.com" : m[2];
  return { host: m[1] === "https" && m[3] && m[3] !== ":443" ? host + m[3] : host, path: m[4] };
}

// newest run per workflow and branch (runs arrive newest first)
export const latest = (runs) => runs.filter((r, i) => runs.findIndex((o) => o.workflow === r.workflow && o.branch === r.branch) === i);

// a key press as a panel action: keys is [[keys], action, label][]; escape closes what's open
export function keyAction(e, keys, open = false) {
  // ctrl and cmd chords belong to keys.json, not the panel
  if (e.modifiers?.control || e.modifiers?.platform) return null;
  const k = e.key_char?.trim() || e.key;
  if (k === "escape") return open ? "close" : null;
  return keys.find(([list]) => list.includes(k))?.[1] ?? null;
}

// a pull request's merge readiness: "2 approvals · checks pass · up to date"
export function readiness(p) {
  const review = p.note === "changes" ? "changes requested" : p.approvals ? `${p.approvals} approval${p.approvals > 1 ? "s" : ""}` : p.note;
  const checks = { pass: "checks pass", pending: "checks running", fail: p.checks.text }[p.checks.status];
  return [review, checks, p.merge].filter(Boolean).join(" · ");
}

export const size = (additions, deletions) => (Number.isFinite(additions) && Number.isFinite(deletions) ? `+${additions} −${deletions}` : "");

const statusWord = { fail: "failing", pass: "passing", pending: "pending", none: "no status" };
export const markdown = (item) => `[${String(item.title).replace(/[\\[\]]/g, "\\$&")}](${item.url}) — ${statusWord[item.status] ?? item.status}`;

// local "2026-01-02 15:04" for a relative time's tooltip
export function exact(at) {
  const d = new Date(at), p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`;

// the lines of gh run view --log-failed up to its last ##[error] (post-job cleanup follows it),
// without the job, step and timestamp columns or colours (raw, or written out as ^[)
export function logTail(text, lines = 30) {
  const out = text.split("\n").map((l) => l.split("\t")).map((c) => (c.length > 2 ? c.slice(2).join("\t") : c.join("\t")).replace(/^\uFEFF?\d{4}-\d\d-\d\dT[\d:.]+Z ?/, "").replace(/(?:\x1b|\^\[)\[[0-9;]*m/g, "").trimEnd());
  const end = out.findLastIndex((l) => l.startsWith("##[error]")) + 1 || out.length;
  while (out.length && !out.at(-1)) out.pop();
  return out.slice(0, end).slice(-lines);
}

// a key typed into the filter: its new text and whether typing goes on, or null for keys it leaves alone
export function typeFilter(text, e) {
  if (e.modifiers?.control || e.modifiers?.platform) return null;
  if (e.key === "escape") return { text: "", typing: false };
  if (e.key === "enter") return { text, typing: false };
  if (e.key === "backspace") return { text: text.slice(0, -1), typing: true };
  const c = e.key_char;
  return c?.length === 1 && c >= " " ? { text: text + c, typing: true } : null;
}
