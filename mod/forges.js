// Loads a repo's pull requests, runs and checks from GitHub (the gh cli) or Forgejo (its REST
// API with forgejo-cli's token). exec is herdr's: (cmd, args, { cwd, timeout }) => { code, stdout, stderr }.
import { FAILED, NO_FORGE, age, latest, parseRemote, rank, runStatus, summary, worst } from "./util.js";

// Forgejo token piped into curl, so it never shows in a command line
const FJ = `
f="$HOME/Library/Application Support/forgejo-cli.forgejo-cli/keys.json"
[ -r "$f" ] || f="\${XDG_DATA_HOME:-$HOME/.local/share}/forgejo-cli/keys.json"
[ -r "$f" ] || exit 3
if [ "$1" = hosts ]; then exec jq -c '{hosts: (.hosts | keys), aliases: (.aliases // {})}' "$f"; fi
header=$(jq -er --arg h "$2" '"Authorization: token " + .hosts[$h].token' "$f") || exit 4
printf '%s\\n' "$header" | curl -fsS --max-time 15 -H @- "https://$2/api/v1$3"`;

const fjStatus = { success: "pass", failure: "fail", error: "fail", pending: "pending", running: "pending", waiting: "pending", blocked: "pending" };
const ghBucket = { pass: "pass", fail: "fail", pending: "pending", skipping: "none", cancel: "fail" };
const firstLine = (s) => s.trim().split("\n")[0];
// forgejo status calls per refresh: the first this many pull requests
const STATUS_PRS = 10;

export const ghRollup = (rollup) => summary((rollup ?? []).map((c) => {
  const state = c.__typename === "CheckRun" ? (c.status !== "COMPLETED" ? "PENDING" : c.conclusion) : c.state;
  return FAILED.includes(state) ? "fail" : ["PENDING", "EXPECTED", "QUEUED", "IN_PROGRESS"].includes(state) ? "pending" : "pass";
}));

// Forgejo lists one task per job: fold them into one run per run number, worst job wins
export function foldTasks(tasks) {
  const runs = new Map();
  for (const t of tasks ?? []) {
    const run = runs.get(t.run_number) ?? { id: String(t.run_number), jobs: [], title: t.display_title, branch: t.head_branch, url: t.url, at: t.created_at };
    run.jobs.push({ name: t.name, status: fjStatus[t.status] ?? "none" });
    if (t.created_at < run.at) run.at = t.created_at;
    runs.set(t.run_number, run);
  }
  return [...runs.values()].map((r) => ({
    ...r, workflow: r.jobs.map((j) => j.name).sort().join(","), title: `#${r.id} ${r.title}`,
    status: worst(r.jobs.map((j) => j.status)),
  }));
}

// repo: { forge, name, main, login, fj?, prs: [...], runs: [...] } -> the panel's sections
export function group(repo, now = Date.now()) {
  const pr = (p) => ({ key: `pr${p.id}`, kind: "pr", id: p.id, url: p.url, status: p.checks.status, updated: p.updated, sha: p.sha, title: `#${p.id} ${p.title}`,
    detail: [p.author !== repo.login ? p.author : "", p.note, p.checks.text].filter(Boolean).join(" · ") });
  const run = (r) => ({ key: `run${r.id}`, kind: "run", id: r.id, url: r.url, status: r.status, jobs: r.jobs,
    title: r.title,
    detail: `${r.branch} · ${r.status === "pending" ? "running " : ""}${age(r.at, now)}` });
  const mine = repo.prs.filter((p) => p.author === repo.login), others = repo.prs.filter((p) => p.author !== repo.login);
  const branches = new Set(mine.map((p) => p.branch));
  return [
    ["My pull requests", mine.filter((p) => !p.draft).map(pr)],
    ["Review requested", others.filter((p) => p.wanted && !p.draft).map(pr)],
    ["Drafts", [...mine, ...others].filter((p) => p.draft).map(pr)],
    ["Other open", others.filter((p) => !p.wanted && !p.draft).map(pr).slice(0, 15)],
    ["Runs on your branches", latest(repo.runs.filter((r) => branches.has(r.branch))).map(run)],
    [`Runs on ${repo.main}`, latest(repo.runs.filter((r) => r.branch === repo.main)).map(run)],
  ].filter(([, items]) => items.length);
}

export function forges(exec) {
  async function gh(args, cwd) {
    const r = await exec("gh", args, { cwd, timeout: 20000 });
    if (r.code !== 0) throw new Error(firstLine(r.stderr || r.stdout));
    return r.stdout;
  }

  async function fj(mode, host = "", path = "") {
    const r = await exec("sh", ["-c", FJ, "sh", mode, host, path], { timeout: 20000 });
    if (r.code !== 0) throw new Error(r.code === 3 ? "forgejo-cli isn't signed in" : firstLine(r.stderr || `forgejo api ${path} failed`));
    return JSON.parse(r.stdout);
  }

  // logins per process: one call each, not one per refresh
  const logins = {};

  async function github(root) {
    const [repo, login, prs, review, runs] = await Promise.all([
      gh(["repo", "view", "--json", "nameWithOwner,defaultBranchRef"], root).then(JSON.parse),
      (logins.github ??= gh(["api", "user", "--jq", ".login"], root).then((s) => s.trim(), (e) => { logins.github = null; throw e; })),
      gh(["pr", "list", "--limit", "40", "--json", "number,title,author,headRefName,isDraft,reviewDecision,statusCheckRollup,url,updatedAt"], root).then(JSON.parse),
      gh(["pr", "list", "--limit", "40", "--search", "review-requested:@me", "--json", "number"], root).then(JSON.parse),
      gh(["run", "list", "--limit", "40", "--json", "databaseId,workflowName,displayTitle,headBranch,status,conclusion,createdAt,url"], root).then(JSON.parse),
    ]);
    const wanted = new Set(review.map((p) => p.number));
    return {
      forge: "github", name: repo.nameWithOwner, main: repo.defaultBranchRef?.name, login,
      prs: prs.map((p) => ({
        id: String(p.number), title: p.title, author: p.author?.login, branch: p.headRefName, url: p.url, updated: p.updatedAt ?? "",
        draft: Boolean(p.isDraft), note: p.reviewDecision === "APPROVED" ? "approved" : p.reviewDecision === "CHANGES_REQUESTED" ? "changes" : "",
        checks: ghRollup(p.statusCheckRollup), wanted: wanted.has(p.number),
      })),
      runs: runs.map((r) => ({ id: String(r.databaseId), workflow: r.workflowName, title: `${r.workflowName} · ${r.displayTitle}`, branch: r.headBranch, url: r.url, at: r.createdAt, status: runStatus(r.status, r.conclusion) })),
    };
  }

  async function forgejo(host, path) {
    const api = (p) => fj("api", host, p);
    logins[host] ??= (await api("/user")).login;
    const login = logins[host];
    const [repo, prs, tasks] = await Promise.all([api(`/repos/${path}`), api(`/repos/${path}/pulls?state=open&limit=40`), api(`/repos/${path}/actions/tasks?limit=50`)]);
    // a status call per pr: only the first 10
    const statuses = await Promise.all(prs.slice(0, STATUS_PRS).map((p) => api(`/repos/${path}/commits/${p.head.sha}/status`).catch(() => null)));
    return {
      forge: "forgejo", name: repo.full_name, main: repo.default_branch, login, fj: { host, path },
      prs: prs.map((p, i) => {
        return {
          id: String(p.number), title: p.title, author: p.user?.login, branch: p.head?.ref, url: p.html_url, updated: p.updated_at ?? "", sha: p.head?.sha,
          draft: Boolean(p.draft), note: "", wanted: (p.requested_reviewers ?? []).some((u) => u.login === login),
          checks: i < STATUS_PRS ? summary((statuses[i]?.statuses ?? []).map((x) => fjStatus[x.status] ?? "pass")) : { status: "none", text: "" },
        };
      }),
      runs: foldTasks(tasks.workflow_runs),
    };
  }

  // the repo around dir, from its origin remote
  let hosts = null;

  async function load(dir) {
    const [top, origin] = await Promise.all([exec("git", ["rev-parse", "--show-toplevel"], { cwd: dir }), exec("git", ["remote", "get-url", "origin"], { cwd: dir })]);
    const root = top.stdout.trim();
    if (!root) throw new Error("Not a git repo");
    const remote = parseRemote(origin.stdout);
    if (!remote) throw new Error(NO_FORGE);
    let repo;
    if (remote.host === "github.com") repo = await github(root);
    else {
      // signed-in hosts, read once per process (a failed read is retried next time)
      const known = (hosts ??= await fj("hosts").catch(() => null)) ?? { hosts: [], aliases: {} };
      const host = known.aliases[remote.host] ?? remote.host;
      if (!known.hosts.includes(host)) throw new Error(NO_FORGE);
      repo = await forgejo(host, remote.path);
    }
    return { root, forge: repo.forge, name: repo.name, fj: repo.fj, at: Date.now(), groups: group(repo) };
  }

  // the checks behind an item, failing first: [{ name, status, detail, url }]
  async function checks(item, ctx) {
    let list;
    if (ctx.forge === "github" && item.kind === "pr") {
      // gh pr checks exits non-zero while checks fail or wait, so read stdout either way
      const r = await exec("gh", ["pr", "checks", item.id, "--json", "name,bucket,link,workflow,description"], { cwd: ctx.root, timeout: 20000 });
      if (!r.stdout.trim()) throw new Error(firstLine(r.stderr || "no checks"));
      list = JSON.parse(r.stdout).map((c) => ({ name: c.workflow ? `${c.workflow} / ${c.name}` : c.name, status: ghBucket[c.bucket] ?? "none", detail: c.description ?? "", url: c.link }));
    } else if (ctx.forge === "github") {
      const { jobs } = JSON.parse(await gh(["run", "view", item.id, "--json", "jobs"], ctx.root));
      list = jobs.map((j) => ({ name: j.name, url: j.url, status: runStatus(j.status, j.conclusion),
        detail: j.steps.filter((s) => s.conclusion === "failure").map((s) => s.name).join(", ") }));
    } else if (item.kind === "pr") {
      const { statuses } = await fj("api", ctx.fj.host, `/repos/${ctx.fj.path}/commits/${item.sha}/status`);
      list = (statuses ?? []).map((s) => ({ name: s.context, status: fjStatus[s.status] ?? "none", detail: s.description ?? "", url: s.target_url }));
    } else list = (item.jobs ?? []).map((j) => ({ ...j, detail: "", url: item.url }));
    return list.sort((a, b) => rank[a.status] - rank[b.status]);
  }

  return { load, checks };
}
