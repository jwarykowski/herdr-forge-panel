import { test } from "node:test";
import assert from "node:assert/strict";
import { foldTasks, forges, ghRollup, group } from "../mod/forges.js";
import { NO_FORGE } from "../mod/util.js";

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

const pr = (id, extra = {}) => ({ id: String(id), title: `t${id}`, author: "me", branch: `b${id}`, url: `u${id}`, updated: "", draft: false, note: "",
  checks: { status: "pass", text: "1 ✓" }, wanted: false, ...extra });

test("ghRollup counts check runs and status contexts", () => {
  const s = ghRollup([
    { __typename: "CheckRun", status: "COMPLETED", conclusion: "SUCCESS" },
    { __typename: "CheckRun", status: "IN_PROGRESS" },
    { __typename: "StatusContext", state: "FAILURE" },
  ]);
  assert.deepEqual(s, { status: "fail", text: "1 failing" });
  assert.deepEqual(ghRollup(null), { status: "none", text: "no checks" });
});

test("foldTasks makes one run per run number, worst job wins", () => {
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
});

test("group splits drafts, reviews and others, and caps others at 15", () => {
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
  assert.deepEqual(groups.Drafts.map((i) => i.id), ["2", "4"]);
  assert.equal(groups["Other open"].length, 15);
  assert.deepEqual(groups["Runs on your branches"].map((i) => i.id), ["r2"]);
  assert.equal(groups["Runs on your branches"][0].title, "ci · x");
  assert.equal(groups["Runs on your branches"][0].detail, "b1 · 1h");
  assert.equal(groups["Review requested"][0].detail, "ann · 1 ✓");
});

test("load reads a GitHub repo through gh", async () => {
  const { exec } = fakeExec([
    ["git rev-parse", "/r\n"],
    ["git remote get-url", "git@github.com:acme/widget.git\n"],
    ["gh repo view", json({ nameWithOwner: "acme/widget", defaultBranchRef: { name: "main" } })],
    ["gh api user", "me\n"],
    ["gh pr list --limit 40 --search", json([{ number: 5 }])],
    ["gh pr list", json([
      { number: 5, title: "theirs", author: { login: "ann" }, headRefName: "f", isDraft: false, reviewDecision: "", statusCheckRollup: [], url: "u5", updatedAt: "2026-01-01T00:00:00Z" },
      { number: 6, title: "mine", author: { login: "me" }, headRefName: "g", isDraft: false, reviewDecision: "APPROVED", statusCheckRollup: [], url: "u6", updatedAt: "2026-01-01T00:00:00Z" },
    ])],
    ["gh run list", json([{ databaseId: 9, workflowName: "ci", displayTitle: "mine", headBranch: "g", status: "completed", conclusion: "failure", createdAt: "2026-01-01T00:00:00Z", url: "u9" }])],
  ]);
  const data = await forges(exec).load("/r/sub");
  assert.equal(data.forge, "github");
  assert.equal(data.name, "acme/widget");
  const labels = data.groups.map(([l]) => l);
  assert.deepEqual(labels, ["My pull requests", "Review requested", "Runs on your branches"]);
  assert.equal(data.groups[0][1][0].detail, "approved · no checks");
  assert.equal(data.groups[2][1][0].status, "fail");
});

test("load reads a Forgejo repo through forgejo-cli's login", async () => {
  const { exec, calls } = fakeExec([
    ["git rev-parse", "/r\n"],
    ["git remote get-url", "git@git.example.org:me/dots.git\n"],
    ["sh -c", ""], // replaced below per mode
  ]);
  const replies = {
    hosts: json({ hosts: ["code.example.org"], aliases: { "git.example.org": "code.example.org" } }),
    "/user": json({ login: "me" }),
    "/repos/me/dots": json({ full_name: "me/dots", default_branch: "main" }),
    "/repos/me/dots/pulls?state=open&limit=40": json([{ number: 3, title: "p", user: { login: "me" }, head: { ref: "f", sha: "abc" }, html_url: "u3", updated_at: "", draft: false }]),
    "/repos/me/dots/actions/tasks?limit=50": json({ workflow_runs: [{ run_number: 1, name: "lint", status: "success", display_title: "x", head_branch: "main", url: "u1", created_at: "2026-01-01T00:00:00Z" }] }),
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
  assert.deepEqual(data.groups.map(([l]) => l), ["My pull requests", "Runs on main"]);
  assert.equal(data.groups[0][1][0].status, "fail");
  assert.equal(data.groups[1][1][0].title, "#1 x");
  assert.ok(calls.every((c) => !c.line.includes("token")), "the token never appears in argv");
});

test("load refuses remotes that aren't GitHub or a signed-in Forgejo", async () => {
  const { exec } = fakeExec([
    ["git rev-parse", "/r\n"],
    ["git remote get-url", "git@gitlab.example:o/r.git\n"],
    ["sh -c", json({ hosts: ["code.example.org"], aliases: {} })],
  ]);
  await assert.rejects(forges(exec).load("/r"), { message: NO_FORGE });
});

test("checks: GitHub pull request reads stdout even when gh exits non-zero", async () => {
  const { exec } = fakeExec([["gh pr checks", { code: 8, stdout: json([
    { name: "build", bucket: "pass", link: "l1", workflow: "ci", description: "" },
    { name: "scan", bucket: "fail", link: "l2", workflow: "", description: "quality gate" },
  ]) }]]);
  const list = await forges(exec).checks({ kind: "pr", id: "5" }, { forge: "github", root: "/r" });
  assert.deepEqual(list, [
    { name: "scan", status: "fail", detail: "quality gate", url: "l2" },
    { name: "ci / build", status: "pass", detail: "", url: "l1" },
  ]);
});

test("checks: GitHub run lists jobs with their failed steps", async () => {
  const { exec } = fakeExec([["gh run view", json({ jobs: [
    { name: "ok", status: "completed", conclusion: "success", url: "j1", steps: [] },
    { name: "bad", status: "completed", conclusion: "failure", url: "j2", steps: [{ name: "Install", conclusion: "success" }, { name: "Test", conclusion: "failure" }] },
  ] })]]);
  const list = await forges(exec).checks({ kind: "run", id: "9" }, { forge: "github", root: "/r" });
  assert.deepEqual(list.map((c) => [c.name, c.status, c.detail]), [["bad", "fail", "Test"], ["ok", "pass", ""]]);
});

test("checks: Forgejo run uses the jobs it already has", async () => {
  const list = await forges(async () => assert.fail("no calls")).checks(
    { kind: "run", url: "u", jobs: [{ name: "a", status: "pass" }, { name: "b", status: "fail" }] }, { forge: "forgejo" });
  assert.deepEqual(list, [{ name: "b", status: "fail", detail: "", url: "u" }, { name: "a", status: "pass", detail: "", url: "u" }]);
});
