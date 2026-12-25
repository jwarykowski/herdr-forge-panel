import { test } from "node:test";
import assert from "node:assert/strict";
import { alerts, snapshot, unseen } from "../mods/gh-status/changes.js";

const pr = (id, status, mine = true) => ({ key: `pr${id}`, kind: "pr", title: `#${id} t`, status, mine });
const run = (id, status, mine = true) => ({ key: `run${id}`, kind: "run", title: `ci · ${id}`, branch: "b", status, mine });

test("SC-NOTIFY-SNAPSHOT snapshot keeps each row's status by key", () => {
  assert.deepEqual(snapshot([["a", [pr(1, "pass")]], ["b", [run(2, "fail")]]]), { pr1: "pass", run2: "fail" });
});

test("SC-NOTIFY-UNSEEN unseen: new rows and rows whose status moved; nothing on a first look", () => {
  const prev = { pr1: "pass", pr2: "pending", run3: "pass" };
  const now = [["a", [pr(1, "pass"), pr(2, "fail"), pr(4, "pass")]], ["b", [run(3, "pass"), run(5, "pending")]]];
  assert.deepEqual([...unseen(prev, now)], ["pr2", "pr4", "run5"]);
  assert.equal(unseen(null, now).size, 0);
});

test("SC-NOTIFY-ALERTS alerts: your checks finishing and your runs failing, nobody else's", () => {
  const prev = { pr1: "pending", pr2: "pending", pr3: "pending", pr4: "pass", pr9: "pending", pr10: "fail", pr12: "fail", run5: "pass", run6: "fail", run8: "pass" };
  const now = [["mine", [pr(1, "pass"), pr(2, "fail"), pr(3, "pending"), pr(4, "fail"), pr(9, "pass", false), pr(10, "fail"), pr(11, "fail"), pr(12, "pass")]],
    ["runs", [run(5, "fail"), run(6, "fail"), run(7, "fail"), run(8, "fail", false)]]];
  assert.deepEqual(alerts(prev, now), [
    { title: "Checks passed", body: "#1 t", level: "success" },
    { title: "Checks failed", body: "#2 t", level: "error" },
    { title: "Checks failed", body: "#4 t", level: "error" },
    { title: "Checks passed", body: "#12 t", level: "success" },
    { title: "Run failed", body: "ci · 5 · b", level: "error" },
    { title: "Run failed", body: "ci · 7 · b", level: "error" },
  ]);
  assert.deepEqual(alerts(null, now), [], "the first poll only sets the baseline");
});
