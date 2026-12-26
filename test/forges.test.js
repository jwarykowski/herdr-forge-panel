import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { curlError, foldTasks, forges, ghMerge, ghRollup, group } from "../mods/gh-status/forges.js";
import { NO_FORGE, NO_REMOTE } from "../mods/gh-status/util.js";

// a fake herdr exec: replies are matched on "cmd arg arg…" prefixes, first match wins
function fakeExec(replies) {
  const calls = [];
  const exec = async (cmd, args = [], opts = {}) => {
    const line = [cmd, ...args].join(" ");
    calls.push({ line, opts });
    for (const [prefix, reply] of replies) {
      if (line.startsWith(prefix)) return { code: 0, stderr: "", ...(typeof reply === "string" ? { stdout: reply } : reply) };
    }
    return { code: 1, stdout: "", stderr: `no reply for ${line}` };
  };
  return { exec, calls };
}
const json = (v) => JSON.stringify(v);
// gh gives only the fields asked for: a list's rows, cut to those named after --json
const asGh = (exec) => async (cmd, args = [], opts = {}) => {
  const r = await exec(cmd, args, opts), fields = args[args.indexOf("--json") + 1]?.split(",");
  if (cmd !== "gh" || !args.includes("--json") || args[1] !== "list" || r.code !== 0) return r;
  return { ...r, stdout: json(JSON.parse(r.stdout).map((row) => Object.fromEntries(Object.entries(row).filter(([k]) => fields.includes(k))))) };
};

const pr = (id, extra = {}) => ({ id: String(id), title: `t${id}`, author: "me", branch: `b${id}`, url: `u${id}`, updated: "", draft: false, note: "",
  checks: { status: "pass", text: "1 ✓" }, wanted: false, ...extra });

test("SC-SECTIONS-ROLLUP ghRollup counts check runs and status contexts", () => {
  const s = ghRollup([
    { __typename: "CheckRun", status: "COMPLETED", conclusion: "SUCCESS" },
    { __typename: "CheckRun", status: "IN_PROGRESS" },
    { __typename: "StatusContext", state: "FAILURE" },
  ]);
  assert.deepEqual(s, { status: "fail", text: "1 failing" });
  assert.deepEqual(ghRollup(null), { status: "none", text: "no checks" });
  const passed = { __typename: "CheckRun", status: "COMPLETED", conclusion: "SUCCESS" };
  assert.deepEqual(ghRollup([passed]), { status: "pass", text: "1 ✓" });
  assert.deepEqual(ghRollup([passed, { __typename: "CheckRun", status: "IN_PROGRESS" }]), { status: "pending", text: "1/2 …" });
  assert.deepEqual(ghRollup([{ __typename: "StatusContext", state: "PENDING" }]), { status: "pending", text: "0/1 …" });
  for (const conclusion of ["TIMED_OUT", "CANCELLED", "ACTION_REQUIRED", "STARTUP_FAILURE"]) assert.equal(ghRollup([{ ...passed, conclusion }]).status, "fail", conclusion);
});

test("SC-SECTIONS-FOLD foldTasks makes one run per run number, worst job wins", () => {
  const runs = foldTasks([
    { run_number: 7, name: "lint", status: "success", display_title: "fix", head_branch: "main", url: "u7", created_at: "2026-01-01T00:01:00Z" },
    { run_number: 7, name: "test", status: "failure", display_title: "fix", head_branch: "main", url: "u7", created_at: "2026-01-01T00:00:00Z" },
    { run_number: 6, name: "lint", status: "running", display_title: "wip", head_branch: "dev", url: "u6", created_at: "2026-01-01T00:00:00Z" },
  ]);
  assert.equal(runs.length, 2);
  assert.deepEqual(runs[0], {
    id: "7", title: "#7 fix", branch: "main", url: "u7", at: "2026-01-01T00:00:00Z", workflow: "lint,test", status: "fail",
    jobs: [{ name: "lint", status: "pass" }, { name: "test", status: "fail" }],
  });
  assert.equal(runs[1].status, "pending");
  const job = (run_number, status, extra = {}) => ({ run_number, name: "test", status, display_title: "x", head_branch: "main", url: "u", created_at: "2026-01-01T00:00:00Z", ...extra });
  assert.equal(foldTasks([job(1, "failure"), job(1, "success", { name: "lint" })])[0].status, "fail", "wherever the failed job is");
  for (const status of ["pending", "waiting", "blocked"]) assert.equal(foldTasks([job(1, status)])[0].status, "pending", status);
  // two workflows with a job of the same name, and one whose second job isn't listed yet
  const two = foldTasks([job(3, "success", { workflow_id: "ci.yml" }), job(2, "failure", { workflow_id: "nightly.yml" }), job(1, "success", { workflow_id: "ci.yml" }), job(1, "success", { workflow_id: "ci.yml", name: "lint" })]);
  assert.deepEqual(two.map((r) => r.workflow), ["ci.yml", "nightly.yml", "ci.yml"]);
});

test("SC-SECTIONS-GROUP group splits drafts, reviews and others, and caps others at 15", () => {
  const repo = {
    forge: "github", login: "me", main: "main",
    prs: [
      pr(1), pr(2, { draft: true }),
      pr(3, { author: "ann", wanted: true }), pr(4, { author: "ann", wanted: true, draft: true }),
      ...Array.from({ length: 20 }, (_, i) => pr(10 + i, { author: "bob" })),
    ],
    runs: [
      { id: "r2", workflow: "ci", title: "ci · x", branch: "b1", url: "", at: "2026-01-01T00:00:00Z", status: "fail" },
      { id: "r1", workflow: "ci", title: "x", branch: "b1", url: "", at: "2026-01-01T00:00:00Z", status: "pass" },
      { id: "r0", workflow: "ci", title: "x", branch: "main", url: "", at: "2026-01-01T00:00:00Z", status: "pass" },
    ],
  };
  const groups = Object.fromEntries(group(repo, Date.parse("2026-01-01T01:00:00Z")).map(([label, items]) => [label, items]));
  assert.deepEqual(Object.keys(groups), ["My pull requests", "Review requested", "Drafts", "Other open", "Runs on your branches", "Runs on main"]);
  assert.deepEqual(groups["My pull requests"].map((i) => i.id), ["1"]);
  assert.deepEqual(groups["Review requested"].map((i) => i.id), ["3"]);
  // what the filter, the branch marks and the notifications go by
  assert.deepEqual([groups["Review requested"][0], groups["Runs on main"][0]].map((i) => [i.key, i.author, i.branch]), [["pr3", "ann", "b3"], ["runr0", undefined, "main"]]);
  assert.deepEqual(groups.Drafts.map((i) => i.id), ["2", "4"]);
  assert.equal(groups["Other open"].length, 15);
  assert.deepEqual(groups["Runs on your branches"].map((i) => i.id), ["r2"]);
  assert.equal(groups["Runs on your branches"][0].title, "ci · x");
  assert.equal(groups["Runs on your branches"][0].detail, "b1 · 1h");
  assert.equal(groups["Review requested"][0].detail, "ann · checks pass");
  assert.deepEqual([groups["My pull requests"][0].mine, groups["Review requested"][0].mine], [true, false]);
  assert.deepEqual([groups["Runs on your branches"][0].mine, groups["Runs on main"][0].mine], [true, false]);
  assert.equal(groups["Runs on main"][0].branch, "main");
});

test("SC-SECTIONS-GITHUB load reads a GitHub repo through gh", async () => {
  const { exec, calls } = fakeExec([
    ["git rev-parse", "/r\n"],
    ["git remote get-url origin", "git@github.com:acme/widget.git\n"],
    ["git branch --show-current", "g\n"],
    ["gh repo view", json({ nameWithOwner: "acme/widget", defaultBranchRef: { name: "main" }, url: "https://github.com/acme/widget" })],
    ["gh api user", "me\n"],
    ["gh pr list --limit 40 --search", json([{ number: 5 }])],
    ["gh pr list", json([
      { number: 5, title: "theirs", author: { login: "ann" }, headRefName: "f", isDraft: false, reviewDecision: "CHANGES_REQUESTED", statusCheckRollup: [{ __typename: "CheckRun", status: "COMPLETED", conclusion: "SUCCESS" }], url: "u5", updatedAt: "2026-01-01T00:00:00Z" },
      { number: 6, title: "mine", author: { login: "me" }, headRefName: "g", isDraft: false, reviewDecision: "APPROVED", statusCheckRollup: [], url: "u6", updatedAt: "2026-01-01T00:00:00Z",
        latestReviews: [{ state: "APPROVED" }, { state: "COMMENTED" }, { state: "APPROVED" }], mergeable: "MERGEABLE", mergeStateStatus: "BEHIND",
        additions: 240, deletions: 12, createdAt: "2020-01-01T00:00:00Z" },
      { number: 7, title: "wip", author: { login: "ann" }, headRefName: "h", isDraft: true, reviewDecision: "APPROVED", statusCheckRollup: [], url: "u7", updatedAt: "2026-01-01T00:00:00Z" },
    ])],
    ["gh run list", json([{ databaseId: 9, workflowName: "ci", displayTitle: "mine", headBranch: "g", status: "completed", conclusion: "failure", createdAt: "2026-01-01T00:00:00Z", url: "u9" },
      ...[[8, "ci"], [7, "lint"], [6, "ci"]].map(([databaseId, workflowName]) => ({ databaseId, workflowName, displayTitle: "x", headBranch: "main", status: "completed", conclusion: "success", createdAt: "2026-01-01T00:00:00Z", url: "u" }))])],
  ]);
  const data = await forges(asGh(exec)).load("/r/sub");
  assert.equal(data.forge, "github");
  assert.equal(data.name, "acme/widget");
  assert.equal(data.url, "https://github.com/acme/widget");
  assert.equal(data.branch, "g");
  const labels = data.groups.map(([l]) => l);
  assert.deepEqual(labels, ["My pull requests", "Review requested", "Drafts", "Runs on your branches", "Runs on main"]);
  assert.deepEqual(data.groups[4][1].map((i) => i.id), ["8", "7"], "the newest of each workflow");
  assert.match(data.groups[1][1][0].detail, / · changes requested · checks pass$/);
  assert.deepEqual(data.groups.slice(0, 3).map(([, items]) => items.map((i) => i.id)), [["6"], ["5"], ["7"]]);
  assert.match(data.groups[0][1][0].detail, /^\d+d · \+240 −12 · 2 approvals · needs rebase$/);
  assert.equal(data.groups[0][1][0].time, "2020-01-01T00:00:00Z");
  assert.ok(data.took >= 0);
  assert.equal(data.groups[3][1][0].status, "fail");
  assert.match(data.groups[2][1][0].detail, / · approved$/);
  assert.ok(calls.filter((c) => c.line.startsWith("gh pr list")).every((c) => /[, ]updatedAt\b/.test(c.line)), "the sort by update needs it");
});

test("SC-REPO-FORGEJO load reads a Forgejo repo through forgejo-cli's login", async () => {
  const { exec, calls } = fakeExec([
    ["git rev-parse", "/r\n"],
    ["git remote get-url origin", "git@git.example.org:me/dots.git\n"],
    ["sh -c", ""], // replaced below per mode
  ]);
  const replies = {
    hosts: json({ hosts: ["code.example.org"], aliases: { "git.example.org": "code.example.org" } }),
    "/user": json({ login: "me" }),
    "/repos/me/dots": json({ full_name: "me/dots", default_branch: "main" }),
    "/repos/me/dots/pulls?state=open&limit=40": json([{ number: 3, title: "p", user: { login: "me" }, head: { ref: "f", sha: "abc" }, html_url: "u3", updated_at: "", draft: false,
      mergeable: false, additions: 3, deletions: 1 },
      { number: 4, title: "q", user: { login: "ann" }, head: { ref: "g", sha: "def" }, html_url: "u4", draft: false, requested_reviewers: [{ login: "bob" }, { login: "me" }] },
      { number: 5, title: "r", user: { login: "ann" }, head: { ref: "h", sha: "123" }, html_url: "u5", draft: true }]),
    "/repos/me/dots/actions/tasks?limit=50": json({ workflow_runs: [{ run_number: 1, name: "lint", status: "success", display_title: "x", head_branch: "main", url: "u1", created_at: "2026-01-01T00:00:00Z" },
      { run_number: 2, name: "test", status: "failure", workflow_id: "ci.yml", display_title: "p", head_branch: "#3", event: "pull_request", url: "u2", created_at: "2026-01-01T00:00:00Z" },
      { run_number: 3, name: "test", status: "success", workflow_id: "ci.yml", display_title: "old", head_branch: "#1", event: "pull_request", url: "u2", created_at: "2026-01-01T00:00:00Z" }] }),
    "/repos/me/dots/commits/abc/status": json({ statuses: [{ status: "failure" }, { status: "success" }] }),
  };
  const wrapped = async (cmd, args, opts) => {
    if (cmd !== "sh") return exec(cmd, args, opts);
    const [, , , mode, host, path] = args;
    if (mode === "api") assert.equal(host, "code.example.org");
    const out = replies[mode === "hosts" ? "hosts" : path];
    return out ? { code: 0, stdout: out, stderr: "" } : { code: 1, stdout: "", stderr: `no ${path}` };
  };
  const data = await forges(wrapped).load("/r");
  assert.equal(data.forge, "forgejo");
  assert.deepEqual(data.fj, { host: "code.example.org", path: "me/dots" });
  assert.equal(data.branch, null, "detached or unread: no branch");
  assert.deepEqual(data.groups.map(([l, items]) => [l, items.map((i) => i.id)]), [["My pull requests", ["3"]], ["Review requested", ["4"]], ["Drafts", ["5"]], ["Runs on your branches", ["2"]], ["Runs on main", ["1"]]]);
  // the run of my pull request #3, under its branch, with its jobs for the dialog
  assert.match(data.groups[3][1][0].detail, /^f · /);
  assert.deepEqual(data.groups[3][1][0].jobs, [{ name: "test", status: "fail" }]);
  assert.equal(data.groups[0][1][0].status, "fail");
  assert.equal(data.groups[4][1][0].title, "#1 x");
  assert.equal(data.groups[0][1][0].detail, "+3 −1 · 1 failing · conflicts");
  assert.ok(calls.every((c) => !c.line.includes("token")), "the token never appears in argv");
});

test("SC-SECTIONS-STATUS-EARLY load: Forgejo status calls start once pull requests arrive, not after the rest", async () => {
  const { exec } = fakeExec([["git rev-parse", "/r\n"], ["git remote get-url origin", "git@code.example.org:me/dots.git\n"]]);
  let statusAsked, repoReplied = false, statusFirst = null;
  const asked = new Promise((resolve) => { statusAsked = resolve; });
  const replies = {
    "/user": json({ login: "me" }),
    "/repos/me/dots/pulls?state=open&limit=40": json([{ number: 3, title: "p", user: { login: "me" }, head: { ref: "f", sha: "abc" }, html_url: "u3" }]),
    "/repos/me/dots/actions/tasks?limit=50": json({ workflow_runs: [] }),
    "/repos/me/dots/commits/abc/status": json({ statuses: [{ status: "success" }] }),
  };
  const wrapped = async (cmd, args, opts) => {
    if (cmd !== "sh") return exec(cmd, args, opts);
    const [, , , mode, , path] = args;
    if (mode === "hosts") return { code: 0, stdout: json({ hosts: ["code.example.org"], aliases: {} }), stderr: "" };
    if (path === "/repos/me/dots") {
      // the repo reply waits for the status call (or gives up), so a status call queued behind it shows
      await Promise.race([asked, new Promise((r) => setTimeout(r, 200))]);
      repoReplied = true;
      return { code: 0, stdout: json({ full_name: "me/dots", default_branch: "main" }), stderr: "" };
    }
    if (path.endsWith("/status")) { statusFirst ??= !repoReplied; statusAsked(); }
    return { code: 0, stdout: replies[path], stderr: "" };
  };
  const data = await forges(wrapped).load("/r");
  assert.equal(statusFirst, true);
  assert.equal(data.groups[0][1][0].status, "pass");
});

test("SC-REPO-UNKNOWN-HOST load refuses remotes that aren't GitHub or a signed-in Forgejo", async () => {
  const { exec } = fakeExec([
    ["git rev-parse", "/r\n"],
    ["git remote get-url origin", "git@gitlab.example:o/r.git\n"],
    ["sh -c", json({ hosts: ["code.example.org"], aliases: {} })],
  ]);
  await assert.rejects(forges(exec).load("/r"), { message: "No GitHub or Forgejo remote" });
});

const forgejoExec = (reply) => async (cmd, args) => {
  if (cmd === "git") return { code: 0, stderr: "", stdout: args[0] === "remote" ? "git@code.example.org:me/dots.git\n" : args[0] === "rev-parse" ? "/r\n" : "" };
  const out = reply(args[3], args[5]);
  return typeof out === "string" ? { code: 0, stdout: out, stderr: "" } : { stdout: "", ...out };
};
const signedIn = json({ hosts: ["code.example.org"], aliases: {} });
const http = (status) => ({ code: 22, stderr: `curl: (22) The requested URL returned error: ${status}\n` });
const dots = (path) => (path === "/user" ? json({ login: "me" }) : path === "/repos/me/dots" ? json({ full_name: "me/dots", default_branch: "main" })
  : path.startsWith("/repos/me/dots/pulls") ? json([{ number: 3, title: "p", user: { login: "me" }, head: { ref: "f", sha: "abc" }, html_url: "u3" }]) : json({ statuses: [] }));

test("SC-SECTIONS-ACTIONS-OFF a Forgejo repo with Actions off still shows its pull requests; another failure says so", async () => {
  const load = (status) => forges(forgejoExec((mode, path) => (mode === "hosts" ? signedIn : path.includes("/actions/") ? http(status) : dots(path)))).load("/r");
  const off = await load(404);
  assert.deepEqual([off.groups.map(([l]) => l), off.problem], [["My pull requests"], null]);
  const broken = await load(500);
  assert.deepEqual([broken.groups.map(([l]) => l), broken.problem], [["My pull requests"], "Actions: code.example.org answered 500"]);
});

test("SC-SECTIONS-PAGES Forgejo pull requests are read a page at a time, so older ones of yours are there", async () => {
  const asked = [];
  const data = await forges(forgejoExec((mode, path) => {
    if (mode === "hosts") return signedIn;
    if (!path.startsWith("/repos/me/dots/pulls")) return path.includes("/actions/") ? json({ workflow_runs: [] }) : dots(path);
    asked.push(path);
    const last = path.includes("page=2");
    return json(Array.from({ length: last ? 1 : 40 }, (_, i) => ({ number: last ? 1 : 100 - i, title: "p", user: { login: last ? "me" : "ann" }, head: { ref: "f", sha: "abc" }, html_url: "u" })));
  })).load("/r");
  assert.deepEqual(asked, ["/repos/me/dots/pulls?state=open&limit=40", "/repos/me/dots/pulls?state=open&limit=40&page=2"]);
  assert.deepEqual(data.groups.find(([l]) => l === "My pull requests")[1].map((i) => i.id), ["1"]);
});

test("SC-REPO-SIGN-IN signing in with fj takes effect on the next load", async () => {
  let hosts = { code: 3, stderr: "" }, reads = 0;
  const f = forges(forgejoExec((mode, path) => (mode === "hosts" ? (reads++, hosts) : path.includes("/actions/") ? json({ workflow_runs: [] }) : dots(path))));
  await assert.rejects(f.load("/r"), { message: NO_FORGE });
  hosts = json({ hosts: ["other.example"], aliases: {} });
  await assert.rejects(f.load("/r"), { message: NO_FORGE });
  hosts = signedIn;
  assert.equal((await f.load("/r")).name, "me/dots");
  await f.load("/r");
  assert.equal(reads, 3, "kept once the host is there");
});

test("SC-REPO-NO-PROGRAM a missing program is named, not taken for a missing remote", async () => {
  const missing = forgejoExec(() => ({ code: 5, stderr: "jq isn't installed\n" }));
  await assert.rejects(forges(missing).load("/r"), { message: "jq isn't installed" });
  const noGh = async (cmd, args) => { if (cmd === "gh") throw new Error("not found"); return { code: 0, stderr: "", stdout: args[0] === "remote" ? "git@github.com:a/b\n" : "/r\n" }; };
  await assert.rejects(forges(noGh).load("/r"), { message: "Couldn't run gh: not found" });
});

test("SC-REPO-NO-JQ the Forgejo script itself names a missing jq", async (t) => {
  const home = mkdtempSync(join(tmpdir(), "forge-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const { mkdirSync, writeFileSync } = await import("node:fs");
  mkdirSync(join(home, "forgejo-cli")); writeFileSync(join(home, "forgejo-cli", "keys.json"), "{}");
  symlinkSync("/bin/sh", join(home, "sh"));
  const real = (cmd, args) => (cmd === "git" ? Promise.resolve({ code: 0, stderr: "", stdout: "https://code.example.org/me/dots\n" })
    : new Promise((resolve) => { execFile("/bin/sh", args, { env: { HOME: home, XDG_DATA_HOME: home, PATH: home } }, (e, stdout, stderr) => resolve({ code: e?.code ?? 0, stdout, stderr })); }));
  await assert.rejects(forges(real).load("/r"), { message: "jq isn't installed" });
  symlinkSync("/bin/sh", join(home, "jq"));
  await assert.rejects(forges(real).load("/r"), { message: "curl isn't installed" });
});

test("SC-REPO-CURL-ERROR curlError puts curl's failures in words", () => {
  assert.equal(curlError("curl: (22) The requested URL returned error: 401", "h").message, "h refused the token (401). Run fj auth login, then r");
  for (const code of [5, 6, 7, 28, 35]) assert.equal(curlError(`curl: (${code}) x`, "h").message, "Can't reach h", String(code));
  assert.equal(curlError("curl: (60) SSL certificate problem\nmore", "h").message, "curl: (60) SSL certificate problem");
});

test("SC-SECTIONS-PAST-40 on GitHub, your own and requested pull requests show past the newest 40, and failed runs don't hide them", async () => {
  const of = (number, login) => ({ number, title: `t${number}`, author: { login }, headRefName: `b${number}`, statusCheckRollup: [], url: "u", createdAt: "2026-01-01T00:00:00Z" });
  const { exec } = fakeExec([
    ["git rev-parse", "/r\n"], ["git remote get-url origin", "ssh://git@ssh.github.com:443/acme/widget.git\n"], ["git branch", "g\n"],
    ["gh repo view", json({ nameWithOwner: "acme/widget", defaultBranchRef: { name: "main" }, url: "u" })], ["gh api user", "me\n"],
    ["gh pr list --limit 40 --search author:@me ", json([of(2, "me")])], ["gh pr list --limit 40 --search review-requested:@me ", json([of(3, "ann")])],
    ["gh pr list", json(Array.from({ length: 40 }, (_, i) => of(100 + i, "bob")))],
    ["gh run list", { code: 1, stdout: "", stderr: "HTTP 502\n" }],
  ]);
  const data = await forges(asGh(exec)).load("/r"), groups = Object.fromEntries(data.groups);
  assert.deepEqual([groups["My pull requests"].map((i) => i.id), groups["Review requested"].map((i) => i.id)], [["2"], ["3"]]);
  assert.equal(data.problem, "Actions: HTTP 502");
});

test("SC-ACTIONS-CHECKS-PR checks: GitHub pull request reads stdout even when gh exits non-zero", async () => {
  const { exec } = fakeExec([["gh pr checks", { code: 8, stdout: json([
    { name: "build", bucket: "pass", link: "l1", workflow: "ci", description: "" },
    { name: "scan", bucket: "fail", link: "l2", workflow: "", description: "quality gate" },
  ]) }]]);
  const list = await forges(exec).checks({ kind: "pr", id: "5" }, { forge: "github", root: "/r" });
  assert.deepEqual(list, [
    { name: "scan", status: "fail", detail: "quality gate", url: "l2" },
    { name: "ci / build", status: "pass", detail: "", url: "l1" },
  ]);
  const bucket = async (b) => (await forges(fakeExec([["gh pr checks", json([{ name: "x", bucket: b }])]]).exec).checks({ kind: "pr", id: "5" }, { forge: "github", root: "/r" }))[0].status;
  assert.deepEqual(await Promise.all(["pending", "skipping", "cancel"].map(bucket)), ["pending", "none", "fail"]);
});

test("SC-ACTIONS-CHECKS-RUN checks: GitHub run lists jobs with their failed steps", async () => {
  const { exec } = fakeExec([["gh run view", json({ jobs: [
    { name: "ok", status: "completed", conclusion: "success", url: "j1", steps: [] },
    { name: "bad", status: "completed", conclusion: "failure", url: "j2", steps: [{ name: "Install", conclusion: "success" }, { name: "Test", conclusion: "failure" }, { name: "Report", conclusion: "failure" }] },
  ] })]]);
  const list = await forges(exec).checks({ kind: "run", id: "9" }, { forge: "github", root: "/r" });
  assert.deepEqual(list.map((c) => [c.name, c.status, c.detail]), [["bad", "fail", "Test, Report"], ["ok", "pass", ""]]);
});

test("SC-ACTIONS-CHECKS-FORGEJO checks: Forgejo run uses the jobs it already has", async () => {
  const list = await forges(async () => assert.fail("no calls")).checks(
    { kind: "run", url: "u", jobs: [{ name: "a", status: "pass" }, { name: "b", status: "fail" }] }, { forge: "forgejo" });
  assert.deepEqual(list, [{ name: "b", status: "fail", detail: "", url: "u" }, { name: "a", status: "pass", detail: "", url: "u" }]);
  const asked = [];
  const pull = await forges(forgejoExec((mode, path) => { asked.push(path); return json({ statuses: [{ context: "ci / test", status: "success", description: "ok", target_url: "t" }, { context: "ci / lint", status: "failure" }] }); }))
    .checks({ kind: "pr", sha: "abc" }, { forge: "forgejo", fj: { host: "code.example.org", path: "me/dots" } });
  assert.deepEqual(asked, ["/repos/me/dots/commits/abc/status"]);
  assert.deepEqual(pull.map((c) => [c.name, c.status, c.detail, c.url]), [["ci / lint", "fail", "", undefined], ["ci / test", "pass", "ok", "t"]]);
});

test("SC-SECTIONS-ONCE repo details and the login are read once per process; a failed read is tried again", async () => {
  let loginFails = true;
  const { exec, calls } = fakeExec([
    ["git rev-parse", "/r\n"],
    ["git remote get-url origin", "git@github.com:acme/widget.git\n"],
    ["gh repo view", json({ nameWithOwner: "acme/widget", defaultBranchRef: { name: "main" }, url: "u" })],
    ["gh api user", () => null],
    ["gh pr list", "[]"],
    ["gh run list", "[]"],
  ]);
  const wrapped = async (cmd, args = [], opts = {}) => {
    if (cmd === "gh" && args[0] === "api" && args[1] === "user") {
      calls.push({ line: "gh api user", opts });
      return loginFails ? { code: 1, stdout: "", stderr: "offline" } : { code: 0, stdout: "me\n", stderr: "" };
    }
    return exec(cmd, args, opts);
  };
  const f = forges(wrapped);
  await assert.rejects(f.load("/r"));
  loginFails = false;
  await f.load("/r");
  await f.load("/r");
  const count = (prefix) => calls.filter((c) => c.line.startsWith(prefix)).length;
  assert.equal(count("gh api user"), 2, "retried once after failing, then kept");
  assert.equal(count("gh repo view"), 1);
  assert.equal(count("gh pr list"), 9, "pull requests and runs still load every time");
  assert.equal(count("gh run list"), 3);
});

test("SC-SECTIONS-PARTS-GITHUB your pull requests or review requests failing leaves the rest, and says so", async () => {
  const one = json([{ number: 1, title: "x", author: { login: "ann" }, headRefName: "f", statusCheckRollup: [], url: "u", createdAt: "2026-01-01T00:00:00Z" }]);
  for (const [search, says] of [["author:@me", "Your pull requests: HTTP 502"], ["review-requested:@me", "Review requests: HTTP 502"]]) {
    const { exec } = fakeExec([
      ["git rev-parse", "/r\n"], ["git remote get-url origin", "git@github.com:acme/widget.git\n"],
      ["gh repo view", json({ nameWithOwner: "acme/widget", defaultBranchRef: { name: "main" }, url: "u" })], ["gh api user", "me\n"],
      [`gh pr list --limit 40 --search ${search} `, { code: 1, stdout: "", stderr: "HTTP 502\n" }], ["gh pr list --limit 40 --search", "[]"], ["gh pr list", one], ["gh run list", "[]"],
    ]);
    const data = await forges(asGh(exec)).load("/r");
    assert.deepEqual([data.groups.map(([l]) => l), data.problem], [["Other open"], says]);
  }
});

test("SC-SECTIONS-PULL-RUNS a Forgejo pull request's run shows under its branch, a closed one's not at all", async () => {
  const mine = { number: 3, title: "p", user: { login: "me" }, head: { ref: "f", sha: "abc" }, html_url: "u3" };
  const run = (run_number, head_branch) => ({ run_number, name: "test", status: "success", workflow_id: "ci.yml", display_title: "x", head_branch, url: "u", created_at: "2026-01-01T00:00:00Z" });
  const f = forges(forgejoExec((mode, path) => mode === "hosts" ? signedIn : path.includes("/actions/") ? json({ workflow_runs: [run(2, "#3"), run(1, "#1")] }) : path.includes("/pulls") ? json([mine]) : dots(path)));
  const runs = (await f.load("/r")).groups.filter(([label]) => label.startsWith("Runs"));
  assert.deepEqual(runs.map(([label, items]) => [label, items.map((i) => i.id)]), [["Runs on your branches", ["2"]]]);
  assert.match(runs[0][1][0].detail, /^f · /);
});

test("SC-SECTIONS-ONCE-FORGEJO the login is read once for a Forgejo host, too", async () => {
  const asked = [];
  const f = forges(forgejoExec((mode, path) => { asked.push(path); return mode === "hosts" ? signedIn : path.includes("/actions/") ? json({ workflow_runs: [] }) : dots(path); }));
  await f.load("/r"); await f.load("/r");
  assert.equal(asked.filter((p) => p === "/user").length, 1);
  assert.equal(asked.filter((p) => p.includes("/pulls")).length, 2);
});

test("SC-SECTIONS-MERGE ghMerge: conflicts, behind, up to date, or nothing while GitHub works it out", () => {
  assert.equal(ghMerge({ mergeable: "CONFLICTING", mergeStateStatus: "UNKNOWN" }), "conflicts");
  assert.equal(ghMerge({ mergeStateStatus: "DIRTY" }), "conflicts");
  assert.equal(ghMerge({ mergeStateStatus: "BEHIND" }), "needs rebase");
  assert.equal(ghMerge({ mergeStateStatus: "BLOCKED" }), "blocked");
  for (const mergeStateStatus of ["CLEAN", "UNSTABLE", "HAS_HOOKS"]) assert.equal(ghMerge({ mergeStateStatus }), "mergeable");
  assert.equal(ghMerge({ mergeable: "UNKNOWN", mergeStateStatus: "UNKNOWN" }), "");
});

test("SC-REPO-NO-ORIGIN load says when there's no origin remote", async () => {
  const { exec } = fakeExec([["git rev-parse", "/r\n"], ["git remote get-url origin", { code: 2, stdout: "", stderr: "error: No such remote 'origin'" }]]);
  await assert.rejects(forges(exec).load("/r"), { message: "No origin remote" });
});

test("SC-ACTIONS-LOG log: the tail of a failed GitHub run, nothing elsewhere", async () => {
  const lines = Array.from({ length: 40 }, (_, i) => `test\tRun tests\t2026-01-01T00:00:00.1234567Z line ${i}`);
  const { exec, calls } = fakeExec([["gh run view 9 --log-failed", lines.join("\n") + "\n"]]);
  const f = forges(exec);
  const tail = await f.log({ kind: "run", id: "9", status: "fail" }, { forge: "github", root: "/r" });
  assert.equal(tail.length, 30);
  assert.deepEqual([tail[0], tail.at(-1)], ["line 10", "line 39"]);
  assert.equal(calls[0].opts.cwd, "/r");
  assert.equal(calls[0].opts.timeout, 60000, "logs get longer than other gh calls");
  for (const status of ["pass", "pending"]) assert.equal(await f.log({ kind: "run", id: "9", status }, { forge: "github" }), null);
  assert.equal(await f.log({ kind: "run", id: "9", status: "fail" }, { forge: "forgejo" }), null);
  await assert.rejects(f.log({ kind: "run", id: "8", status: "fail" }, { forge: "github", root: "/r" }), { message: "no reply for gh run view 8 --log-failed" });
});

test("SC-SECTIONS-PAGES-STOP Forgejo pull requests stop at 200", async () => {
  let pages = 0;
  await forges(forgejoExec((mode, path) => {
    if (mode === "hosts") return signedIn;
    if (!path.startsWith("/repos/me/dots/pulls")) return path.includes("/actions/") ? json({ workflow_runs: [] }) : dots(path);
    pages++;
    return json(Array.from({ length: 40 }, (_, i) => ({ number: pages * 100 + i, title: "p", user: { login: "ann" }, head: { ref: "f", sha: "abc" }, html_url: "u" })));
  })).load("/r");
  assert.equal(pages, 5);
});

test("SC-REPO-TOKEN the Forgejo script sends the token on stdin, never in curl's arguments", async (t) => {
  const { chmodSync, mkdirSync, readFileSync, writeFileSync } = await import("node:fs");
  const home = mkdtempSync(join(tmpdir(), "forge-")), log = join(home, "sent");
  t.after(() => rmSync(home, { recursive: true, force: true }));
  mkdirSync(join(home, "forgejo-cli")); writeFileSync(join(home, "forgejo-cli", "keys.json"), "{}");
  const bin = (name, body) => { writeFileSync(join(home, name), `#!/bin/sh\n${body}\n`); chmodSync(join(home, name), 0o755); };
  bin("jq", `printf 'jq|%s|\\n' "$*" >> "${log}"; case "$1" in -c) echo '${signedIn}';; *) echo 'Authorization: token fake-token';; esac`);
  bin("curl", `read -r header; printf 'curl|%s|%s\\n' "$*" "$header" >> "${log}"
case "$*" in */user) echo '{"login":"me"}';; */pulls*) echo '[]';; *) echo '{}';; esac`);
  const calls = [], traces = [];
  const exec = (cmd, args) => {
    calls.push([cmd, ...args].join(" "));
    if (cmd === "git") return Promise.resolve({ code: 0, stderr: "", stdout: "https://code.example.org/me/dots\n" });
    // -x writes each command as it runs
    return new Promise((resolve) => {
      const sh = execFile("/bin/sh", ["-x", ...args], { env: { HOME: home, XDG_DATA_HOME: home, PATH: home } }, (e, stdout, stderr) => { traces.push(...stderr.split("\n")); resolve({ code: e?.code ?? 0, stdout, stderr }); });
      sh.stdin.end();
    });
  };
  await forges(exec).load("/r");
  const sent = readFileSync(log, "utf8").trim().split("\n").map((l) => l.split("|"));
  const requests = sent.filter(([cmd]) => cmd === "curl");
  assert.equal(requests.length, 4, "the login, the repo, its pull requests and its runs");
  for (const [, args, header] of requests) {
    assert.match(args, / https:\/\/code\.example\.org\/api\/v1\//);
    assert.equal(header, "Authorization: token fake-token");
  }
  assert.ok(sent.every(([, args]) => !args.includes("fake-token")));
  const held = traces.filter((l) => l.includes("fake-token"));
  assert.ok(held.length >= 8, "the trace shows the token where the shell itself holds it");
  assert.deepEqual(held.filter((l) => !/^\++ (header=|printf )/.test(l)), [], "only the shell's own assignment and printf");
  assert.ok(calls.every((c) => !c.includes("fake-token")));
});
