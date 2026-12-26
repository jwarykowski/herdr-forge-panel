// Loads a repo's pull requests, runs and checks from GitHub (the gh cli) or Forgejo (its REST
// API with forgejo-cli's token). exec is herdr's: (cmd, args, { cwd, timeout }) => { code, stdout, stderr }.
import { FAILED, NO_FORGE, NO_REMOTE, age, latest, logTail, parseRemote, rank, readiness, runStatus, size, summary, worst } from "./util.js";

// Forgejo token piped into curl, so it never shows in a command line
const FJ = `
f="$HOME/Library/Application Support/forgejo-cli.forgejo-cli/keys.json"
[ -r "$f" ] || f="\${XDG_DATA_HOME:-$HOME/.local/share}/forgejo-cli/keys.json"
[ -r "$f" ] || exit 3
for p in jq curl; do command -v "$p" >/dev/null 2>&1 || { echo "$p isn't installed" >&2; exit 5; }; done
if [ "$1" = hosts ]; then exec jq -c '{hosts: (.hosts | keys), aliases: (.aliases // {})}' "$f"; fi
header=$(jq -er --arg h "$2" '"Authorization: token " + .hosts[$h].token' "$f") || exit 4
printf '%s\\n' "$header" | curl -fsS --max-time 15 -H @- "https://$2/api/v1$3"`;

const fjStatus = { success: "pass", failure: "fail", error: "fail", pending: "pending", running: "pending", waiting: "pending", blocked: "pending" };
const ghBucket = { pass: "pass", fail: "fail", pending: "pending", skipping: "none", cancel: "fail" };
const firstLine = (s) => s.trim().split("\n")[0];
// curl's -f errors, in words
const refused = { 401: "refused the token (401). Run fj auth login, then r", 403: "won't let this token read the repo (403)", 404: "has no such repo, or the token can't see it (404)" };
export function curlError(stderr, host) {
  const said = firstLine(stderr), status = /error: (\d{3})\b/.exec(said)?.[1];
  if (status) return Object.assign(new Error(`${host} ${refused[status] ?? `answered ${status}`}`), { status: Number(status) });
  return new Error(/^curl: \((?:5|6|7|28|35)\)/.test(said) ? `Can't reach ${host}` : said);
}
// forgejo status calls per refresh: the first this many pull requests
const STATUS_PRS = 10;
const PAGE = 40, MAX_PAGES = 5;
const PR_FIELDS = "number,title,author,headRefName,isDraft,reviewDecision,latestReviews,mergeable,mergeStateStatus,additions,deletions,statusCheckRollup,url,createdAt,updatedAt";

// conflicts, behind the base branch, blocked by its rules, or mergeable; UNKNOWN (not computed yet) says nothing
export const ghMerge = (p) => p.mergeable === "CONFLICTING" || p.mergeStateStatus === "DIRTY" ? "conflicts"
  : p.mergeStateStatus === "BEHIND" ? "needs rebase" : p.mergeStateStatus === "BLOCKED" ? "blocked"
  : ["CLEAN", "UNSTABLE", "HAS_HOOKS"].includes(p.mergeStateStatus) ? "mergeable" : "";

export const ghRollup = (rollup) => summary((rollup ?? []).map((c) => {
  const state = c.__typename === "CheckRun" ? (c.status !== "COMPLETED" ? "PENDING" : c.conclusion) : c.state;
  return FAILED.includes(state) ? "fail" : ["PENDING", "EXPECTED", "QUEUED", "IN_PROGRESS"].includes(state) ? "pending" : "pass";
}));

// Forgejo lists one task per job: fold them into one run per run number, worst job wins
export function foldTasks(tasks) {
  const runs = new Map();
  for (const t of tasks ?? []) {
    const run = runs.get(t.run_number) ?? { id: String(t.run_number), jobs: [], file: t.workflow_id, title: t.display_title, branch: t.head_branch, url: t.url, at: t.created_at };
    run.jobs.push({ name: t.name, status: fjStatus[t.status] ?? "none" });
    if (t.created_at < run.at) run.at = t.created_at;
    runs.set(t.run_number, run);
  }
  // the workflow's file tells two with the same job names apart, and one whose jobs are still being listed
  return [...runs.values()].map(({ file, ...r }) => ({
    ...r, workflow: file ?? r.jobs.map((j) => j.name).sort().join(","), title: `#${r.id} ${r.title}`,
    status: worst(r.jobs.map((j) => j.status)),
  }));
}

// repo: { forge, name, main, login, fj?, prs: [...], runs: [...] } -> the panel's sections
export function group(repo, now = Date.now()) {
  const mine = repo.prs.filter((p) => p.author === repo.login), others = repo.prs.filter((p) => p.author !== repo.login);
  const branches = new Set(mine.map((p) => p.branch));
  const pr = (p) => ({ key: `pr${p.id}`, kind: "pr", id: p.id, url: p.url, status: p.checks.status, updated: p.updated, sha: p.sha, title: `#${p.id} ${p.title}`,
    author: p.author, branch: p.branch, mine: p.author === repo.login, time: p.at,
    detail: [p.author !== repo.login ? p.author : "", p.at ? age(p.at, now) : "", size(p.additions, p.deletions), readiness(p)].filter(Boolean).join(" · ") });
  const run = (r) => ({ key: `run${r.id}`, kind: "run", id: r.id, url: r.url, status: r.status, jobs: r.jobs,
    title: r.title, branch: r.branch, mine: branches.has(r.branch), time: r.at,
    detail: `${r.branch} · ${r.status === "pending" ? "running " : ""}${age(r.at, now)}` });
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
  // exec rejects when a program can't start
  const start = (cmd, args, opts) => exec(cmd, args, opts).catch((e) => { throw new Error(`Couldn't run ${cmd}: ${e.message ?? e}`); });

  async function gh(args, cwd, timeout = 20000) {
    const r = await start("gh", args, { cwd, timeout });
    if (r.code !== 0) throw new Error(firstLine(r.stderr || r.stdout));
    return r.stdout;
  }

  async function fj(mode, host = "", path = "") {
    const r = await start("sh", ["-c", FJ, "sh", mode, host, path], { timeout: 20000 });
    if (r.code === 3) throw Object.assign(new Error("forgejo-cli isn't signed in"), { signedOut: true });
    if (r.code !== 0) throw curlError(r.stderr || `forgejo api ${path} failed`, host);
    return JSON.parse(r.stdout);
  }

  // per process: logins and repo names, urls and default branches rarely change; a failed read is retried
  const logins = {}, repos = {};
  const once = (cache, key, read) => (cache[key] ??= read().catch((e) => { delete cache[key]; throw e; }));

  // a section that may fail without taking the rest with it: its error is kept in problems
  const part = (name, problems, reading, fallback) => reading.catch((e) => { problems.push(`${name}: ${e.message}`); return fallback; });

  async function github(root) {
    const problems = [], list = (...args) => gh(["pr", "list", "--limit", String(PAGE), ...args, "--json", PR_FIELDS], root).then(JSON.parse);
    const [repo, login, open, mine, review, runs] = await Promise.all([
      once(repos, root, () => gh(["repo", "view", "--json", "nameWithOwner,defaultBranchRef,url"], root).then(JSON.parse)),
      once(logins, "github", () => gh(["api", "user", "--jq", ".login"], root).then((s) => s.trim())),
      list(),
      // yours and those waiting on you, however many newer ones there are
      part("Your pull requests", problems, list("--search", "author:@me"), []),
      part("Review requests", problems, list("--search", "review-requested:@me"), []),
      part("Actions", problems, gh(["run", "list", "--limit", "40", "--json", "databaseId,workflowName,displayTitle,headBranch,status,conclusion,createdAt,url"], root).then(JSON.parse), []),
    ]);
    const wanted = new Set(review.map((p) => p.number));
    const prs = [...new Map([...review, ...mine, ...open].map((p) => [p.number, p])).values()];
    return {
      problems,
      forge: "github", name: repo.nameWithOwner, url: repo.url, main: repo.defaultBranchRef?.name, login,
      prs: prs.map((p) => ({
        id: String(p.number), title: p.title, author: p.author?.login, branch: p.headRefName, url: p.url, updated: p.updatedAt ?? "", at: p.createdAt,
        draft: Boolean(p.isDraft), note: p.reviewDecision === "APPROVED" ? "approved" : p.reviewDecision === "CHANGES_REQUESTED" ? "changes" : "",
        approvals: (p.latestReviews ?? []).filter((r) => r.state === "APPROVED").length, merge: ghMerge(p),
        additions: p.additions, deletions: p.deletions,
        checks: ghRollup(p.statusCheckRollup), wanted: wanted.has(p.number),
      })),
      runs: runs.map((r) => ({ id: String(r.databaseId), workflow: r.workflowName, title: `${r.workflowName} · ${r.displayTitle}`, branch: r.headBranch, url: r.url, at: r.createdAt, status: runStatus(r.status, r.conclusion) })),
    };
  }

  async function forgejo(host, path) {
    const api = (p) => fj("api", host, p);
    const problems = [];
    // every page up to 200, so your own older ones are there
    const pulls = (async () => {
      const all = [];
      for (let page = 1; page <= MAX_PAGES; page++) {
        const got = await api(`/repos/${path}/pulls?state=open&limit=${PAGE}${page > 1 ? `&page=${page}` : ""}`);
        all.push(...got);
        if (got.length < PAGE) break;
      }
      return all;
    })();
    const [login, repo, prs, tasks, statuses] = await Promise.all([
      once(logins, host, () => api("/user").then((u) => u.login)),
      api(`/repos/${path}`), pulls,
      // a repo with Actions off answers 404: no runs, nothing wrong
      part("Actions", problems, api(`/repos/${path}/actions/tasks?limit=50`).catch((e) => { if (e.status === 404) return { workflow_runs: [] }; throw e; }), { workflow_runs: [] }),
      // a status call per pr: only the first 10
      pulls.then((list) => Promise.all(list.slice(0, STATUS_PRS).map((p) => api(`/repos/${path}/commits/${p.head.sha}/status`).catch(() => null)))),
    ]);
    return {
      problems, forge: "forgejo", name: repo.full_name, url: repo.html_url, main: repo.default_branch, login, fj: { host, path },
      prs: prs.map((p, i) => {
        return {
          id: String(p.number), title: p.title, author: p.user?.login, branch: p.head?.ref, url: p.html_url, updated: p.updated_at ?? "", sha: p.head?.sha,
          at: p.created_at, draft: Boolean(p.draft), note: "", merge: p.mergeable === false ? "conflicts" : "", additions: p.additions, deletions: p.deletions, wanted: (p.requested_reviewers ?? []).some((u) => u.login === login),
          checks: i < STATUS_PRS ? summary((statuses[i]?.statuses ?? []).map((x) => fjStatus[x.status] ?? "pass")) : { status: "none", text: "" },
        };
      }),
      // a pull request's run gives "#7" for its branch
      runs: foldTasks(tasks.workflow_runs).map((r) => ({ ...r, branch: prs.find((p) => `#${p.number}` === r.branch)?.head?.ref ?? r.branch })),
    };
  }

  // the repo around dir, from its origin remote
  let hosts = null;

  async function load(dir) {
    const started = Date.now();
    const [top, origin, branch] = await Promise.all(["rev-parse --show-toplevel", "remote get-url origin", "branch --show-current"]
      .map((args) => start("git", args.split(" "), { cwd: dir })));
    const root = top.stdout.trim();
    if (!root) throw new Error("Not a git repo");
    if (!origin.stdout.trim()) throw new Error(NO_REMOTE);
    const remote = parseRemote(origin.stdout);
    if (!remote) throw new Error(NO_FORGE);
    let repo;
    if (remote.host === "github.com") repo = await github(root);
    else {
      // signed-in hosts, kept once read; read again for a host that isn't there, which may have signed in since
      const find = () => { const host = hosts?.aliases[remote.host] ?? remote.host; return hosts?.hosts.includes(host) ? host : null; };
      if (!find()) hosts = await fj("hosts").catch((e) => { if (e.signedOut) return null; throw e; });
      const host = find();
      if (!host) throw new Error(NO_FORGE);
      repo = await forgejo(host, remote.path);
    }
    return { root, problem: repo.problems.join(" · ") || null, branch: branch.stdout.trim() || null, forge: repo.forge, name: repo.name, url: repo.url, fj: repo.fj, at: Date.now(), took: Date.now() - started, groups: group(repo) };
  }

  // the checks behind an item, failing first: [{ name, status, detail, url }]
  async function checks(item, ctx) {
    let list;
    if (ctx.forge === "github" && item.kind === "pr") {
      // gh pr checks exits non-zero while checks fail or wait, so read stdout either way
      const r = await start("gh", ["pr", "checks", item.id, "--json", "name,bucket,link,workflow,description"], { cwd: ctx.root, timeout: 20000 });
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

  // the end of a failed GitHub run's failed steps, as lines; null where there's no such log
  async function log(item, ctx) {
    if (ctx.forge !== "github" || item.kind !== "run" || item.status !== "fail") return null;
    return logTail(await gh(["run", "view", item.id, "--log-failed"], ctx.root, 60000));
  }

  return { load, checks, log };
}
