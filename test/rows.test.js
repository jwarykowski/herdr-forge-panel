import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_ROWS, emptyState, entries, nextSort } from "../mods/gh-status/rows.js";
import { NO_FORGE, NO_REMOTE } from "../mods/gh-status/util.js";

const item = (kind, id, status = "pass", updated = "") => ({ kind, id: String(id), status, updated });
const ids = (rows) => rows.filter((r) => r.type === "item").map((r) => r.item.id);

const groups = [
  ["My pull requests", [item("pr", 1, "pass", "2026-01-01"), item("pr", 3, "fail", "2026-01-02"), item("pr", 2, "pending", "2026-01-03")]],
  ["Other open", Array.from({ length: 8 }, (_, i) => item("pr", 10 + i))],
  ["Runs on main", [item("run", "r1"), item("run", "r2")]],
];

test("SC-VIEW-PARTS entries groups pull requests and runs into parts with counts", () => {
  const rows = entries(groups, "attention", new Set());
  const parts = rows.filter((r) => r.type === "part");
  assert.deepEqual(parts.map((p) => [p.kind, p.count, p.first]), [["pr", 11, true], ["run", 2, false]]);
  assert.deepEqual(rows.filter((r) => r.type === "header").map((h) => [h.label, h.count]), [["My pull requests", 3], ["Other open", 8], ["Runs on main", 2]]);
});

test("SC-VIEW-MORE entries caps a section and offers show more, until expanded", () => {
  const collapsed = entries(groups, "number", new Set());
  const more = collapsed.find((r) => r.type === "more");
  assert.deepEqual(more, { type: "more", label: "Other open", open: false, hidden: 8 - MAX_ROWS });
  assert.equal(ids(collapsed).filter((id) => Number(id) >= 10).length, MAX_ROWS);
  const open = entries(groups, "number", new Set(["Other open"]));
  assert.equal(ids(open).filter((id) => Number(id) >= 10).length, 8);
  assert.equal(open.find((r) => r.type === "more").open, true);
});

test("SC-VIEW-SORT entries sorts pull requests only", () => {
  const mine = (sort) => ids(entries([groups[0], groups[2]], sort, new Set())).slice(0, 3);
  assert.deepEqual(mine("attention"), ["3", "2", "1"]);
  assert.deepEqual(mine("updated"), ["2", "3", "1"]);
  assert.deepEqual(mine("number"), ["3", "2", "1"]);
  assert.deepEqual(ids(entries([groups[2]], "number", new Set())), ["r1", "r2"]);
});

test("SC-VIEW-SORT-NEXT nextSort cycles", () => {
  assert.equal(nextSort("attention"), "updated");
  assert.equal(nextSort("updated"), "number");
  assert.equal(nextSort("number"), "attention");
});

const named = (kind, id, title, branch, author) => ({ ...item(kind, id), title, branch, author });
const people = [
  ["My pull requests", [named("pr", 1, "#1 Fix login", "fix/login", "me"), named("pr", 2, "#2 Add docs", "docs", "me")]],
  ["Other open", Array.from({ length: 8 }, (_, i) => named("pr", 10 + i, `#${10 + i} Bump`, `dep-${i}`, "bot"))],
  ["Runs on main", [named("run", "r1", "ci · Fix login", "main")]],
];

test("SC-VIEW-FILTER a filter narrows by title, branch or author, any case, and shows every match", () => {
  const f = (filter) => ids(entries(people, "number", new Set(), { filter }));
  assert.deepEqual(f("LOGIN"), ["1", "r1"]);
  assert.deepEqual(f("docs"), ["2"]);
  assert.deepEqual(f("dep-3"), ["13"], "by branch alone");
  assert.deepEqual(f("fix login"), ["1", "r1"], "typed in lower case");
  const cased = [["Other open", [named("pr", 5, "#5 x", "Dep/Next", "Ann")]]];
  for (const filter of ["dep/next", "ann"]) assert.deepEqual(ids(entries(cased, "number", new Set(), { filter })), ["5"], filter);
  assert.equal(f("bot").length, 8, "past the cap, no show more");
  assert.equal(entries(people, "number", new Set(), { filter: "bot" }).some((r) => r.type === "more"), false);
  assert.deepEqual(entries(people, "number", new Set(), { filter: "docs" }).filter((r) => r.type !== "item").map((r) => r.type), ["part", "header"]);
  assert.deepEqual(f("nothing"), []);
  assert.deepEqual(entries(people, "number", new Set(), { filter: "  " }), entries(people, "number", new Set()), "blank is no filter");
});

test("SC-VIEW-BRANCH the current branch's rows float to the top of their section, marked here", () => {
  const rows = entries(people, "number", new Set(), { branch: "fix/login" }).filter((r) => r.type === "item");
  assert.deepEqual(rows.slice(0, 2).map((r) => [r.item.id, r.here]), [["1", true], ["2", false]]);
  const floated = entries(people, "number", new Set(), { branch: "dep-0" }).filter((r) => r.type === "item");
  assert.deepEqual(floated.slice(2, 4).map((r) => [r.item.id, r.here]), [["10", true], ["17", false]]);
  assert.ok(entries(people, "number", new Set()).filter((r) => r.type === "item").every((r) => r.here === false));
});

test("SC-REPO-EMPTY empty states say what to do next", () => {
  assert.deepEqual(emptyState({ error: NO_FORGE }), { text: `${NO_FORGE}. The panel reads origin: github.com through gh, or a Forgejo host signed in with fj auth login.`, alarm: false });
  assert.match(emptyState({ error: NO_REMOTE }).text, /git remote add origin/);
  assert.match(emptyState({ error: "Not a git repo" }).text, /Focus a terminal/);
  assert.match(emptyState({ error: "forgejo-cli isn't signed in" }).text, /fj auth login/);
  assert.deepEqual(emptyState({ error: "HTTP 502" }), { text: "HTTP 502", alarm: true });
  assert.match(emptyState({}).text, /^No folder/);
  assert.match(emptyState({ data: {}, filter: "x" }).text, /Nothing matches "x"\. Esc clears/);
  assert.match(emptyState({ data: {} }).text, /^Nothing open/);
});
