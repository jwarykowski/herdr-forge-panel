import { test } from "node:test";
import assert from "node:assert/strict";
import { age, latest, parseRemote, runStatus, summary, updatedAgo, worst } from "../mod/util.js";

test("parseRemote reads ssh, scp-style and https remotes", () => {
  assert.deepEqual(parseRemote("git@git.example.org:me/dots.git\n"), { host: "git.example.org", path: "me/dots" });
  assert.deepEqual(parseRemote("https://code.example.org/me/dots.git"), { host: "code.example.org", path: "me/dots" });
  assert.deepEqual(parseRemote("ssh://git@host.example:2222/o/r.git"), { host: "host.example", path: "o/r" });
  assert.deepEqual(parseRemote("https://github.com/acme/widget"), { host: "github.com", path: "acme/widget" });
  assert.equal(parseRemote(""), null);
});

test("summary puts failures first, then pending", () => {
  assert.deepEqual(summary(["pass", "fail", "pending"]), { status: "fail", text: "1 failing" });
  assert.deepEqual(summary(["pass", "pass", "pending"]), { status: "pending", text: "2/3 …" });
  assert.deepEqual(summary(["pass", "pass"]), { status: "pass", text: "2 ✓" });
  assert.deepEqual(summary([]), { status: "none", text: "no checks" });
});

test("worst picks fail, then pending, then pass", () => {
  assert.equal(worst(["pass", "pending"]), "pending");
  assert.equal(worst(["pass", "fail", "pending"]), "fail");
  assert.equal(worst([]), "none");
});

test("runStatus maps GitHub status and conclusion", () => {
  assert.equal(runStatus("in_progress", null), "pending");
  assert.equal(runStatus("completed", "success"), "pass");
  assert.equal(runStatus("completed", "failure"), "fail");
  assert.equal(runStatus("completed", "timed_out"), "fail");
  assert.equal(runStatus("completed", "skipped"), "none");
});

test("age and updatedAgo", () => {
  const now = Date.parse("2026-01-02T00:00:00Z");
  assert.equal(age("2026-01-01T23:59:30Z", now), "30s");
  assert.equal(age("2026-01-01T23:00:00Z", now), "1h");
  assert.equal(age("2025-12-30T00:00:00Z", now), "3d");
  assert.equal(updatedAgo(now - 30000, now), "just now");
  assert.equal(updatedAgo(now - 120000, now), "2m ago");
});

test("latest keeps the newest run per workflow and branch", () => {
  const runs = [
    { id: "3", workflow: "ci", branch: "main" },
    { id: "2", workflow: "ci", branch: "main" },
    { id: "1", workflow: "lint", branch: "main" },
  ];
  assert.deepEqual(latest(runs).map((r) => r.id), ["3", "1"]);
});
