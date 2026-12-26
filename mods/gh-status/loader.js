// A panel's loads: one view, for the folder in focus, and a cache of loaded repos by root.
// load(dir) resolves to data with a root. reset() runs when the view moves to another folder.
// The newest load of a folder wins; older answers are dropped, even when they arrive last.
export class Loader {
  constructor(load, { reset = () => {}, delay = 300 } = {}) {
    this.load = load; this.reset = reset; this.delay = delay;
    this.dir = null; this.data = null; this.error = null;
    this.seq = 0; this.latest = new Map(); this.inflight = new Set();
    this.roots = new Map(); this.cache = new Map(); this.kept = new Map();
  }

  get loading() { return this.inflight.has(this.dir); }

  cached(dir) { return this.cache.get(this.roots.get(dir)); }

  move(dir) {
    if (dir === this.dir) return;
    this.dir = dir; this.data = this.cached(dir) ?? null; this.error = null;
    this.reset();
  }

  // focus another folder: true when the view changed, "load" when it has nothing to show yet
  focus(dir) {
    if (dir === this.dir) return false;
    if (!this.cached(dir) && !this.inflight.has(dir)) return "load";
    this.move(dir);
    return true;
  }

  // a place in the order loads start in, for one from outside the view: take it before loading
  ticket() { return ++this.seq; }

  // two folders of one repo share its place in the cache, so only a load that started later replaces it
  keep(seq, data) {
    if (seq < (this.kept.get(data.root) ?? 0)) return false;
    this.kept.set(data.root, seq); this.cache.set(data.root, data);
    if (this.data?.root === data.root) this.data = data;
    return true;
  }

  // a background load (a poll): dropped while a load of that repo is on its way, which is newer
  put(data, seq = this.ticket()) {
    if ([...this.inflight].some((d) => d === data.root || this.roots.get(d) === data.root)) return false;
    return this.keep(seq, data);
  }

  // start a load of dir: its ticket, or null when one is already on its way (force starts another)
  begin(dir, force = false) {
    if (!dir || (this.inflight.has(dir) && !force)) return null;
    this.move(dir);
    const seq = ++this.seq;
    this.latest.set(dir, seq); this.inflight.add(dir);
    return seq;
  }

  // run a begun load; sleep(ms) waits out quick repeats of a forced one
  async finish(seq, dir, { force = false, sleep } = {}) {
    const newest = () => this.latest.get(dir) === seq;
    try {
      if (force && sleep) { await sleep(this.delay); if (!newest()) return; }
      const data = await this.load(dir);
      if (!newest()) return;
      this.roots.set(dir, data.root); this.keep(seq, data);
      if (this.dir === dir) { this.data = this.cache.get(data.root); this.error = null; }
    } catch (e) {
      if (newest() && this.dir === dir) this.error = String(e.message ?? e);
    } finally {
      if (newest()) this.inflight.delete(dir);
    }
  }
}
