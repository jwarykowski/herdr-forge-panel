import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_ROWS, entries, nextSort } from "../mod/rows.js";

const item = (kind, id, status = "pass", updated = "") => ({ kind, id: String(id), status, updated });
const ids = (rows) => rows.filter((r) => r.type === "item").map((r) => r.item.id);

const groups = [
  ["My pull requests", [item("pr", 1, "pass", "2026-01-01"), item("pr", 3, "fail", "2026-01-02"), item("pr", 2, "pending", "2026-01-03")]],
  ["Other open", Array.from({ length: 8 }, (_, i) => item("pr", 10 + i))],
  ["Runs on main", [item("run", "r1"), item("run", "r2")]],
];

test("entries groups pull requests and runs into parts with counts", () => {
  const rows = entries(groups, "attention", new Set());
  const parts = rows.filter((r) => r.type === "part");
  assert.deepEqual(parts.map((p) => [p.kind, p.count, p.first]), [["pr", 11, true], ["run", 2, false]]);
  assert.deepEqual(rows.filter((r) => r.type === "header").map((h) => [h.label, h.count]), [["My pull requests", 3], ["Other open", 8], ["Runs on main", 2]]);
});

test("entries caps a section and offers show more, until expanded", () => {
  const collapsed = entries(groups, "number", new Set());
  const more = collapsed.find((r) => r.type === "more");
  assert.deepEqual(more, { type: "more", label: "Other open", open: false, hidden: 8 - MAX_ROWS });
  assert.equal(ids(collapsed).filter((id) => Number(id) >= 10).length, MAX_ROWS);
  const open = entries(groups, "number", new Set(["Other open"]));
  assert.equal(ids(open).filter((id) => Number(id) >= 10).length, 8);
  assert.equal(open.find((r) => r.type === "more").open, true);
});

test("entries sorts pull requests only", () => {
  const mine = (sort) => ids(entries([groups[0], groups[2]], sort, new Set())).slice(0, 3);
  assert.deepEqual(mine("attention"), ["3", "2", "1"]);
  assert.deepEqual(mine("updated"), ["2", "3", "1"]);
  assert.deepEqual(mine("number"), ["3", "2", "1"]);
  assert.deepEqual(ids(entries([groups[2]], "number", new Set())), ["r1", "r2"]);
});

test("nextSort cycles", () => {
  assert.equal(nextSort("attention"), "updated");
  assert.equal(nextSort("number"), "attention");
});
