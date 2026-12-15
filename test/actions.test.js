import { test } from "node:test";
import assert from "node:assert/strict";
import { actions, failingList } from "../mod/actions.js";

function fakeHost() {
  const calls = [];
  return { calls, exec: (...a) => calls.push(["exec", ...a]), run: (...a) => calls.push(["run", ...a]) };
}
const keys = (item, forge) => actions(item, { forge, root: "/r", name: "o/r" }, fakeHost()).map((a) => a.key).join("");
const prItem = (status) => ({ kind: "pr", id: "12", url: "https://forge.example/o/r/pull/12", status, title: "#12 x" });
const runItem = (status) => ({ kind: "run", id: "99", url: "https://forge.example/o/r/actions/runs/99", status, title: "ci · x" });

test("each kind, status and forge gets its own actions", () => {
  assert.equal(keys(prItem("fail"), "github"), "oycdlvaf");
  assert.equal(keys(prItem("pass"), "github"), "oycdva");
  assert.equal(keys(runItem("fail"), "github"), "oylRaf");
  assert.equal(keys(runItem("pending"), "github"), "oywa");
  assert.equal(keys(prItem("fail"), "forgejo"), "oycvaf");
  assert.equal(keys(runItem("fail"), "forgejo"), "oyaf");
});

test("keys are unique", () => {
  for (const forge of ["github", "forgejo"]) for (const item of [prItem("fail"), runItem("fail"), runItem("pending")]) {
    const k = keys(item, forge);
    assert.equal(new Set(k).size, k.length, `${forge} ${item.kind}`);
  }
});

test("terminal and rerun actions run the right commands in the repo", () => {
  const host = fakeHost();
  const list = actions(runItem("fail"), { forge: "github", root: "/r", name: "o/r" }, host);
  list.find((a) => a.key === "l").go();
  list.find((a) => a.key === "R").go();
  const opened = [];
  list.find((a) => a.key === "o").go({ open_url: (u) => opened.push(u) });
  const [tab, rerun] = host.calls;
  assert.equal(tab[1], "tab.new");
  assert.equal(tab[2].folder, "/r");
  assert.match(tab[2].argv[2], /^gh run view 99 --log-failed \| less -R; /);
  assert.deepEqual(rerun.slice(1), ["gh", ["run", "rerun", "99", "--failed"], { cwd: "/r" }]);
  assert.deepEqual(opened, ["https://forge.example/o/r/actions/runs/99"]);
});

test("the fix prompt lists failing checks, and the chosen AI tool gets it", () => {
  const host = fakeHost();
  const fix = actions(prItem("fail"), { forge: "github", root: "/r", name: "o/r" }, host).find((a) => a.key === "f");
  const checks = [{ name: "ci / test", status: "fail", detail: "Test", url: "https://forge.example/j/1" }, { name: "lint", status: "pass" }];
  const prompt = fix.prompt(checks);
  assert.equal(prompt, "CI is failing on pull request #12 (https://forge.example/o/r/pull/12) in o/r.\n\nFailing checks:\n- ci / test: Test (https://forge.example/j/1)\n\nFind out why (use the gh cli), fix it and tell me what you changed.");
  fix.go({}, "do it", { key: "gemini", run: ["gemini"] });
  assert.deepEqual(host.calls[0], ["run", "tab.new", { name: "fix #12", folder: "/r", focus: true, argv: ["gemini"], task: "do it" }]);
});

test("ask works with no checks loaded yet", () => {
  const ask = actions(runItem("pass"), { forge: "forgejo", root: "/r", name: "o/r" }, fakeHost()).find((a) => a.key === "a");
  assert.equal(ask.prompt(null), "About Forgejo Actions run ci · x (https://forge.example/o/r/actions/runs/99) in o/r.\n\n");
});

test("failingList skips passing checks", () => {
  assert.equal(failingList([{ name: "a", status: "pass" }]), "");
  assert.equal(failingList([{ name: "b", status: "fail" }]), "- b");
});
