import { test } from "node:test";
import assert from "node:assert/strict";
import { Loader } from "../mods/gh-status/loader.js";

// loads that resolve when the test says so
function deferred() {
  const pending = [];
  const load = (dir) => new Promise((resolve, reject) => pending.push({ dir, resolve, reject }));
  return { load, pending, answer: (i, data) => pending[i].resolve(data) };
}

test("SC-VIEW-LOAD a load fills the view and the cache; another folder starts clean", async () => {
  const { load, answer } = deferred();
  let resets = 0;
  const l = new Loader(load, { reset: () => resets++ });
  const seq = l.begin("/a/src");
  assert.equal(l.loading, true);
  const done = l.finish(seq, "/a/src");
  answer(0, { root: "/a", n: 1 });
  await done;
  assert.deepEqual([l.data.n, l.loading, l.cached("/a/src").n, resets], [1, false, 1, 1]);
  assert.equal(l.begin("/a/src") !== null, true, "a finished folder can load again");
});

test("SC-VIEW-LOAD-TWICE a second load of a folder in flight is skipped unless forced", () => {
  const l = new Loader(deferred().load);
  assert.notEqual(l.begin("/a"), null);
  assert.equal(l.begin("/a"), null);
  assert.notEqual(l.begin("/a", true), null);
});

test("SC-VIEW-LOAD-NEWEST the newest load of a folder wins, even when an older one answers last", async () => {
  const { load, answer } = deferred();
  const l = new Loader(load);
  const one = l.begin("/a"), first = l.finish(one, "/a");
  const two = l.begin("/a", true), second = l.finish(two, "/a");
  answer(1, { root: "/a", period: "7d" });
  await second;
  answer(0, { root: "/a", period: "24h" });
  await first;
  assert.equal(l.data.period, "7d");
  assert.equal(l.cached("/a").period, "7d", "the cache keeps the newest too");
  assert.equal(l.loading, false);
});

test("SC-VIEW-LOAD-REPEATS quick forced repeats: only the last one loads", async () => {
  let calls = 0;
  const l = new Loader(async (dir) => ({ root: dir, call: ++calls }));
  const sleep = () => new Promise((r) => setTimeout(r, 0));
  const a = l.finish(l.begin("/a", true), "/a", { force: true, sleep });
  const b = l.finish(l.begin("/a", true), "/a", { force: true, sleep });
  await Promise.all([a, b]);
  assert.equal(calls, 1);
});

test("SC-VIEW-LOAD-RETURN coming back to a cached folder mid-load still shows the fresh answer", async () => {
  const { load, answer } = deferred();
  const l = new Loader(load);
  l.cache.set("/a", { root: "/a", period: "24h" }); l.roots.set("/a", "/a");
  l.cache.set("/b", { root: "/b" }); l.roots.set("/b", "/b");
  l.focus("/a");
  const p = l.finish(l.begin("/a", true), "/a");
  assert.equal(l.focus("/b"), true);
  assert.equal(l.focus("/a"), true);
  assert.equal(l.data.period, "24h", "the old copy shows while the new one loads");
  answer(0, { root: "/a", period: "7d" });
  await p;
  assert.equal(l.data.period, "7d");
});

test("SC-VIEW-LOAD-FOCUS focus asks for a load only when there is nothing to show", () => {
  const l = new Loader(deferred().load);
  assert.equal(l.focus("/a"), "load");
  l.begin("/a");
  l.dir = null;
  assert.equal(l.focus("/a"), true, "a load on its way: show the spinner, don't start another");
  assert.equal(l.focus("/a"), false);
});

test("SC-VIEW-LOAD-ERROR a failed load shows its error only in its own folder", async () => {
  const l = new Loader(async (dir) => { throw new Error(`no ${dir}`); });
  const p = l.finish(l.begin("/a"), "/a");
  await p;
  assert.equal(l.error, "no /a");
  l.cache.set("/b", { root: "/b" }); l.roots.set("/b", "/b");
  const q = l.finish(l.begin("/c"), "/c");
  l.focus("/b");
  await q;
  assert.equal(l.error, null);
});

test("SC-VIEW-LOAD-PUT put caches a load from elsewhere and shows it when the view is on its repo", async () => {
  const { load, answer } = deferred();
  const l = new Loader(load);
  const done = l.finish(l.begin("/a/src"), "/a/src");
  answer(0, { root: "/a", n: 1 });
  await done;
  l.put({ root: "/a", n: 2 });
  assert.deepEqual([l.data.n, l.cached("/a/src").n], [2, 2]);
  l.put({ root: "/b", n: 3 });
  assert.equal(l.data.n, 2, "another repo only caches");
  assert.equal(l.cache.get("/b").n, 3);
});

test("SC-VIEW-LOAD-PUT-BUSY put drops a background load while that repo is loading, else updates the view", () => {
  const l = new Loader(async () => ({}));
  l.begin("/r/sub");
  l.roots.set("/r/sub", "/r");
  assert.equal(l.put({ root: "/r", v: 1 }), false);
  l.inflight.clear();
  l.data = { root: "/r", v: 0 };
  l.put({ root: "/r", v: 2 });
  assert.equal(l.data.v, 2);
  assert.equal(l.cache.get("/r").v, 2);
});
