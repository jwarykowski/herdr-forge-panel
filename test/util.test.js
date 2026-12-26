import { test } from "node:test";
import assert from "node:assert/strict";
import { age, exact, keyAction, latest, logTail, markdown, parseRemote, readiness, runStatus, seconds, size, summary, typeFilter, updatedAgo, worst } from "../mods/gh-status/util.js";

test("SC-REPO-REMOTE parseRemote reads ssh, scp-style and https remotes", () => {
  assert.deepEqual(parseRemote("git@git.example.org:me/dots.git\n"), { host: "git.example.org", path: "me/dots" });
  assert.deepEqual(parseRemote("https://code.example.org/me/dots.git"), { host: "code.example.org", path: "me/dots" });
  assert.deepEqual(parseRemote("ssh://git@host.example:2222/o/r.git"), { host: "host.example", path: "o/r" });
  for (const end of ["", "/", ".git", ".git/"]) assert.deepEqual(parseRemote(`https://github.com/acme/widget${end}`), { host: "github.com", path: "acme/widget" });
  assert.deepEqual(parseRemote("ssh://git@ssh.github.com:443/acme/widget.git"), { host: "github.com", path: "acme/widget" });
  assert.deepEqual(parseRemote("https://code.example.org:3000/me/dots.git"), { host: "code.example.org:3000", path: "me/dots" });
  assert.equal(parseRemote("https://code.example.org:443/me/dots").host, "code.example.org");
  assert.equal(parseRemote(""), null);
});

test("SC-SECTIONS-SUMMARY summary puts failures first, then pending", () => {
  assert.deepEqual(summary(["pass", "fail", "pending"]), { status: "fail", text: "1 failing" });
  assert.deepEqual(summary(["pass", "pass", "pending"]), { status: "pending", text: "2/3 …" });
  assert.deepEqual(summary(["pass", "pass"]), { status: "pass", text: "2 ✓" });
  assert.deepEqual(summary([]), { status: "none", text: "no checks" });
});

test("SC-SECTIONS-WORST worst picks fail, then pending, then pass", () => {
  assert.equal(worst(["pass", "pending"]), "pending");
  assert.equal(worst(["pass", "fail", "pending"]), "fail");
  assert.equal(worst([]), "none");
});

test("SC-SECTIONS-RUN-STATUS runStatus maps GitHub status and conclusion", () => {
  assert.equal(runStatus("in_progress", null), "pending");
  assert.equal(runStatus("completed", "success"), "pass");
  assert.equal(runStatus("completed", "failure"), "fail");
  assert.equal(runStatus("completed", "timed_out"), "fail");
  assert.equal(runStatus("completed", "skipped"), "none");
});

test("SC-SECTIONS-AGE age and updatedAgo", () => {
  const now = Date.parse("2026-01-02T00:00:00Z");
  assert.equal(age("2026-01-01T23:59:30Z", now), "30s");
  assert.equal(age("2026-01-01T23:00:00Z", now), "1h");
  assert.equal(age("2025-12-30T00:00:00Z", now), "3d");
  assert.deepEqual([59, 60, 3599, 3600, 86399, 86400].map((s) => age(new Date(now - s * 1000).toISOString(), now)), ["59s", "1m", "59m", "1h", "23h", "1d"]);
  assert.deepEqual([59999, 60000].map((ms) => updatedAgo(now - ms, now)), ["just now", "1m ago"]);
});

test("SC-SECTIONS-LATEST latest keeps the newest run per workflow and branch", () => {
  const runs = [
    { id: "3", workflow: "ci", branch: "main" },
    { id: "2", workflow: "ci", branch: "main" },
    { id: "1", workflow: "lint", branch: "main" },
  ];
  assert.deepEqual(latest(runs).map((r) => r.id), ["3", "1"]);
  assert.equal(latest([{ workflow: "ci", branch: "a" }, { workflow: "ci", branch: "b" }]).length, 2, "each branch has its own");
});

test("SC-VIEW-KEYS keyAction reads the typed character, so shifted keys need no table", () => {
  const keys = [[["o"], "open"], [["O"], "repo"], [["?"], "help"], [["enter", "space"], "actions"], [["j", "down"], "down"]];
  const press = (key, key_char, modifiers = {}) => keyAction({ key, key_char, modifiers }, keys);
  assert.equal(press("o", "o"), "open");
  assert.equal(press("o", "O", { shift: true }), "repo");
  assert.equal(press("/", "?", { shift: true }), "help");
  assert.equal(press("space", " "), "actions", "whitespace falls back to the key name");
  assert.equal(press("down"), "down");
  assert.equal(press("o", "o", { control: true }), null, "ctrl-o is not o");
  assert.equal(keyAction({ key: "escape", modifiers: {} }, keys, true), "close");
  assert.equal(keyAction({ key: "escape", modifiers: {} }, keys), null);
  assert.equal(press("o", "o", { platform: true }), null, "nor is cmd-o");
});

test("SC-SECTIONS-READINESS readiness: reviews, checks and merge state", () => {
  const p = (extra) => ({ note: "", checks: { status: "none", text: "no checks" }, merge: "", ...extra });
  assert.equal(readiness(p({ approvals: 2, checks: { status: "pass", text: "3 ✓" }, merge: "mergeable" })), "2 approvals · checks pass · mergeable");
  assert.equal(readiness(p({ approvals: 1, note: "approved" })), "1 approval");
  assert.equal(readiness(p({ note: "approved" })), "approved");
  assert.equal(readiness(p({ note: "changes", approvals: 1, checks: { status: "fail", text: "2 failing" } })), "changes requested · 2 failing");
  assert.equal(readiness(p({ checks: { status: "pending", text: "1/2 …" }, merge: "needs rebase" })), "checks running · needs rebase");
  assert.equal(readiness(p({})), "");
});

test("SC-ACTIONS-FORMAT size, markdown, seconds and exact times", () => {
  assert.equal(size(240, 12), "+240 −12");
  assert.equal(size(undefined, 1), "");
  assert.equal(size(1, undefined), "");
  assert.equal(markdown({ title: "#3 x", url: "u", status: "pass" }), "[#3 x](u) — passing");
  assert.equal(markdown({ title: "ci", url: "u", status: "odd" }), "[ci](u) — odd");
  assert.equal(markdown({ title: "ci", url: "u", status: "none" }), "[ci](u) — no status");
  assert.equal(markdown({ title: "x](evil) [y", url: "u", status: "pass" }), "[x\\](evil) \\[y](u) — passing");
  assert.equal(markdown({ title: "x\\](evil)", url: "u", status: "pass" }), "[x\\\\\\](evil)](u) — passing");
  assert.equal(seconds(4210), "4.2s");
  const at = new Date(2026, 0, 2, 3, 4).getTime();
  assert.equal(exact(at), "2026-01-02 03:04");
  assert.equal(exact(new Date(at).toISOString()), "2026-01-02 03:04");
});

test("SC-ACTIONS-LOG-TIDY logTail drops gh's columns, colours and trailing blanks", () => {
  const text = "job\tstep\t2026-01-01T00:00:00.5Z \x1b[31merror\x1b[0m: boom\njob\tstep\t2026-01-01T00:00:01Z \tat x\nplain\n\n";
  assert.deepEqual(logTail(text), ["error: boom", "\tat x", "plain"]);
  assert.deepEqual(logTail("a\nb\nc", 2), ["b", "c"]);
  assert.deepEqual(logTail("^[[36mok^[[39m"), ["ok"]);
  assert.deepEqual(logTail("job\tstep\t\uFEFF2026-01-01T00:00:00.1Z boom"), ["boom"], "gh starts some steps with a BOM");
  assert.deepEqual(logTail(""), []);
  const failed = "j\ts\t2026-01-01T00:00:00Z boom\nj\ts\t2026-01-01T00:00:00Z ##[error]Process completed with exit code 1.\nj\ts\t2026-01-01T00:00:00Z Cleaning up";
  assert.deepEqual(logTail(failed), ["boom", "##[error]Process completed with exit code 1."], "ends at the last error, not the cleanup");
  const long = [...Array.from({ length: 20 }, (_, i) => `a${i}`), "##[error]one", ...Array.from({ length: 40 }, (_, i) => `b${i}`), "##[error]two", ...Array.from({ length: 10 }, () => "Cleaning up")];
  const tail = logTail(long.join("\n"));
  assert.deepEqual([tail.length, tail[0], tail.at(-1)], [30, "b11", "##[error]two"], "30 lines before the last error, whatever follows it");
});

test("SC-VIEW-FILTER-TYPE typeFilter edits the text; Esc clears, Enter keeps it, other keys pass", () => {
  const k = (key, key_char, modifiers = {}) => ({ key, key_char, modifiers });
  assert.deepEqual(typeFilter("ab", k("c", "c")), { text: "abc", typing: true });
  assert.deepEqual(typeFilter("ab", k("/", "/")), { text: "ab/", typing: true });
  assert.deepEqual(typeFilter("ab", k("backspace")), { text: "a", typing: true });
  assert.deepEqual(typeFilter("ab", k("enter", "\n")), { text: "ab", typing: false });
  assert.deepEqual(typeFilter("ab", k("escape")), { text: "", typing: false });
  assert.equal(typeFilter("ab", k("down")), null);
  for (const key of ["r", "backspace", "enter", "escape"]) assert.equal(typeFilter("ab", k(key, key === "r" ? "r" : undefined, { control: true })), null, `ctrl-${key}`);
});
