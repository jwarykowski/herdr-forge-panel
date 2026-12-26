// Forge panel for the focused pane's repo (GitHub through gh, Forgejo through its API with
// forgejo-cli's login): your pull requests, reviews waiting on you, drafts, other open ones, and
// the latest runs on your branches and the default branch. Lives in the right panel stack as
// the "github" block. ? lists the keys: j/k move, enter quick actions, a ask AI, o open, O the repo, s sort,
// / filter, y copy, R rerun, n notify, r refresh. Each repo loads once, when first shown; r reloads it. The same mod, opened with
// props.part = "actions", is the quick actions dialog.
import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex, Scrollbar, ScrollHandle, TextareaState, Textarea } from "gpui-base";
import { spaces, panes, focused, exec, layout, theme, run, props, openOverlay, closeOverlay, shared, nextCommand, knownAgents, notify, checking, settings } from "herdr";
import { ELSEWHERE, exact, keyAction, seconds, statusGlyph, typeFilter, updatedAgo } from "./util.js";
import { Loader } from "./loader.js";
import { forges } from "./forges.js";
import { PARTS, SORTS, emptyState, entries, nextSort } from "./rows.js";
import { actions } from "./actions.js";
import { alerts, snapshot, unseen } from "./changes.js";

const MOD = "gh-status";
const VERSION = "0.4.2";
// [default keys, action, what it does]; keys.json "mod:gh-status" bindings to "gh-status.<action>" add to them
const KEYS = [
  [["j", "down"], "down", "Next row"],
  [["k", "up"], "up", "Previous row"],
  [["enter", "space"], "actions", "Details and actions, or show more"],
  [["o"], "open", "Open the row in the browser"],
  [["y"], "copy", "Copy the row as markdown"],
  [["/"], "filter", "Filter rows, Esc clears"],
  [["a"], "ask", "Ask AI about the row"],
  [["O"], "repo", "Open the repo in the browser"],
  [["s"], "sort", "Next sort"],
  [["R"], "rerun", "Re-run a run's failed jobs"],
  [["n"], "notify", "Notifications for this repo"],
  [["r"], "refresh", "Reload"],
  [["?"], "help", "These shortcuts"],
];
const KEY_LABELS = { down: "↓", up: "↑", enter: "↵", space: "space" };
const MAX_CHECKS = 8;
const POLL = 5 * 60 * 1000;
const forge = forges(exec);
const host = { exec, run, openOverlay };
const stored = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const statusColour = { fail: "ansi1", pass: "ansi2", pending: "working", none: "dim" };
const glyph = (t, status) => div().w(12).flex_none().text_color(t[statusColour[status]]).child(statusGlyph[status]);
const spinner = (t, size) => svg("mods/workspace-chrome/spinner.svg").size(size).text_color(t.muted).spin(900);
const loadingRow = (t) => h_flex().gap(6).items_center().text_size(11).text_color(t.dim).child(spinner(t, 11)).child("Loading");
// the dialog's own keys; action letters come first
const DIALOG_KEYS = [[["j", "down"], "down"], [["k", "up"], "up"], [["enter"], "pick"]];

// rows changed since the panel last showed this repo; save: remember this load as the last shown
function marked(data) {
  return { ...data, unseen: unseen(stored(`${MOD}.seen.${data.root}`, null), data.groups) };
}

// the shown repo's rows count as seen from now on
const saw = (data) => localStorage.setItem(`${MOD}.seen.${data.root}`, JSON.stringify(snapshot(data.groups)));

function focusedPane() {
  const f = focused();
  return { f, pane: f?.pane ? panes().find((p) => p.pane === f.pane) : null };
}

function cwd() {
  const { f, pane } = focusedPane();
  return pane?.cwd || f?.cwd || spaces().find((s) => s.active)?.folder || null;
}

// the machine the focused terminal is on, null for this one: its paths mean nothing here
function machine() {
  const f = focused();
  return spaces().find((s) => (f?.space ? s.id === f.space : s.active))?.machine ?? null;
}

const branch = () => focusedPane().pane?.branch ?? null;

const findNode = (n, id) => (n?.id === id ? n : (n?.children ?? []).reduce((hit, c) => hit ?? findNode(c, id), null));

function panelShown() {
  const root = layout(), panel = findNode(root, "panel"), body = findNode(root, "panel-body");
  return Boolean(panel && !panel.hidden && body?.active === "github");
}

class Actions {
  constructor(view, p, cx) {
    this.view = view; this.p = p;
    this.at = 0; this.list = actions(p.item, p.ctx, host);
    this.checks = null; this.checksError = null; this.editing = null; this.prompt = null;
    this.agents = []; this.agent = null;
    cx.spawn(async (cx) => {
      this.agents = (await knownAgents().catch(() => [])).filter((a) => a.installed);
      this.agent = this.agents.find((a) => a.key === localStorage.getItem(`${MOD}.agent`)) ?? this.agents[0] ?? null;
      cx.notify();
    });
    const start = p.start && this.list.find((a) => a.name === p.start && a.prompt);
    if (start) this.pick(start, cx);
    // undefined while loading, null when the item has no log
    this.log = undefined;
    cx.spawn(async (cx) => { this.log = await forge.log(p.item, p.ctx).catch((e) => [String(e.message ?? e)]); cx.notify(); });
    cx.spawn(async (cx) => {
      try { this.checks = await forge.checks(p.item, p.ctx); } catch (e) { this.checksError = String(e.message ?? e); }
      // refill an untouched prompt now the failing checks are known
      if (this.editing && this.prompt.value() === this.untouched) this.prompt.set_value(this.untouched = this.editing.prompt(this.checks));
      cx.notify();
    });
  }

  // keep: dismissed, or an action nothing else takes the keyboard after: the panel takes it back
  close(keep = false) {
    closeOverlay(this.p.overlay);
    if (keep) run(`${MOD}.focus`);
  }

  pick(a, cx) {
    if (!a.prompt) { this.close(a.keep); a.go(cx); return; }
    // ai actions: edit the first message before the tab opens
    this.editing = a;
    this.untouched = a.prompt(this.checks);
    this.prompt = TextareaState.new({ value: this.untouched });
    this.prompt.on("submit", (_e, cx) => this.send(cx));
    this.prompt.focus();
  }

  send(cx) {
    const task = this.prompt.value().trim();
    if (!task || !this.agent) return;
    this.close();
    this.editing.go(cx, task, this.agent);
  }

  choose(agent) { this.agent = agent; localStorage.setItem(`${MOD}.agent`, agent.key); }

  key(e, cx) {
    const k = e.key, m = e.modifiers ?? {}, cmd = m.platform || m.control;
    if (this.editing) {
      if (k === "enter" && cmd) this.send(cx);
      else if (cmd && /^[1-9]$/.test(k) && this.agents[Number(k) - 1]) this.choose(this.agents[Number(k) - 1]);
      else if (k === "escape" && this.menuOpen) this.menuOpen = false;
      else if (k === "escape") { this.editing = null; this.prompt = null; this.view.handle.focus(); }
      else return;
    } else {
      const name = keyAction(e, [...this.list.map((a) => [[a.key], a.name]), ...DIALOG_KEYS], true);
      const hit = this.list.find((a) => a.name === name);
      if (hit) this.pick(hit, cx);
      else if (name === "down") this.at = Math.min(this.list.length - 1, this.at + 1);
      else if (name === "up") this.at = Math.max(0, this.at - 1);
      else if (name === "pick") this.pick(this.list[this.at], cx);
      else if (name === "close") this.close(true);
      else return;
    }
    cx.stop_propagation();
    cx.notify();
  }

  checksView(t) {
    const label = div().text_size(10.5).font_medium().text_color(t.muted).child(this.p.item.kind === "pr" ? "CHECKS" : "JOBS");
    const note = (text) => v_flex().gap(4).child(label).child(div().text_size(11).text_color(t.dim).child(text));
    if (this.checksError) return note(this.checksError);
    if (!this.checks) return v_flex().gap(4).child(label).child(loadingRow(t));
    if (!this.checks.length) return note("None");
    const visible = this.checks.slice(0, MAX_CHECKS), rest = this.checks.length - visible.length;
    return v_flex().gap(2).child(label).children(visible.map((c, i) =>
      h_flex().id(`check-${i}`).gap(8).px(4).py(1).items_start().rounded(4).cursor_pointer().hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => { if (c.url) cx.open_url(c.url); })
        .child(glyph(t, c.status))
        .child(v_flex().flex_1().min_w(0)
          .child(div().truncate().child(c.name))
          .when(Boolean(c.detail), (el) => el.child(div().text_size(11).text_color(t.dim).truncate().child(c.detail))))))
      .when(rest > 0, (el) => el.child(div().pl(24).text_size(11).text_color(t.dim).child(`${rest} more`)));
  }

  logView(t) {
    const label = div().text_size(10.5).font_medium().text_color(t.muted).child("FAILED STEP LOG");
    if (this.log === undefined) return v_flex().gap(4).pt(10).child(label).child(loadingRow(t));
    return v_flex().gap(4).pt(10).child(label)
      .child(v_flex().p(8).rounded(6).bg(t.background).font_family(settings().font_family ?? "JetBrains Mono").text_size(10.5).text_color(t.muted)
        .children((this.log.length ? this.log : ["(empty)"]).map((line) => div().child(line || " "))));
  }

  agentPicker(t) {
    const menu = v_flex().absolute().bottom(34).right(0).w(170).p(4).gap(1).rounded(8).border_1().border_color(t.border).bg(t.raised)
      .children(this.agents.map((a, i) => h_flex().id(`agent-${a.key}`).h(28).px(8).gap(8).items_center().rounded(5).cursor_pointer()
        .when(a === this.agent, (el) => el.bg(t.selected)).hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => { this.choose(a); this.menuOpen = false; cx.stop_propagation(); cx.notify(); })
        .child(div().flex_1().child(a.name))
        .child(div().text_size(10.5).text_color(t.dim).child(`⌘${i + 1}`))));
    return div().relative().flex_none()
      .child(h_flex().id("agent-pick").h(30).px(10).gap(6).items_center().rounded(6).border_1().border_color(t.border).bg(t.raised)
        .cursor_pointer().hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => { this.menuOpen = !this.menuOpen; cx.notify(); })
        .child(div().child(this.agent?.name ?? "No AI tool"))
        .child(div().text_size(10).text_color(t.muted).child(this.menuOpen ? "▴" : "▾")))
      .when(Boolean(this.menuOpen), (el) => el.child(menu));
  }

  render(t) {
    const item = this.p.item, part = PARTS.find(([k]) => k === item.kind);
    const body = this.editing
      ? v_flex().flex_1().min_h(0).gap(10)
        .child(div().text_size(10.5).font_medium().text_color(t.muted).child(this.editing.label.toUpperCase()))
        .child(div().flex_1().min_h(0)
          .child(Textarea.new(this.prompt).size_full().p(10).rounded(8).border(1).border_color(t.input).bg(t.background).text_color(t.foreground).text_size(13)))
        .child(h_flex().flex_none().gap(8).items_center().pt(2)
          .child(div().flex_1().text_size(11).text_color(t.dim).child("⌘↵ start · Esc back"))
          .child(this.agentPicker(t))
          .child(h_flex().id("send").h(30).px(14).items_center().rounded(6).bg(t.solid).text_color(t.solid_foreground).font_medium().cursor_pointer()
            .hover((s) => s.opacity(0.88)).on_click((_e, cx) => this.send(cx)).child(this.agent ? `Start ${this.agent.name}` : "Start")))
      : v_flex().flex_1().min_h(0).gap(10)
        .child(v_flex().id("forge-checks").flex_1().min_h(0).overflow_y_scroll().child(this.checksView(t))
          .when(this.log !== null, (el) => el.child(this.logView(t))))
        .child(v_flex().flex_none().pt(6).border_t(1).border_color(t.border).gap(1).children(this.list.map((a, i) =>
          h_flex().id(`act-${a.key}`).h(28).px(8).gap(10).items_center().rounded(6).cursor_pointer()
            .when(i === this.at, (el) => el.bg(t.selected))
            .hover((s) => s.bg(t.hover))
            .on_click((_e, cx) => { this.pick(a, cx); cx.notify(); })
            .child(div().w(16).flex_none().text_size(11).font_medium().text_color(t.muted).child(a.key))
            .child(div().flex_1().child(a.label))
            .child(div().text_size(11).text_color(t.dim).child(a.hint ?? "")))));
    return v_flex().id("forge-actions").size_full().min_h(0).p(16).gap(10).rounded(8).bg(t.popover).text_size(12.5).text_color(t.foreground)
      .track_focus(this.view.handle)
      .on_key_down((e, cx) => this.key(e, cx))
      .child(h_flex().gap(8).items_center()
        .child(svg(`mods/${MOD}/${part[2]}.svg`).size(14).flex_none().text_color(t.muted))
        .child(div().text_size(11).text_color(t.muted).child(`${part[1]} · ${this.p.ctx.name}`))
        .child(div().flex_1())
        .child(div().text_size(11).text_color(t.dim).child("Esc")))
      .child(h_flex().gap(8).items_start()
        .child(glyph(t, item.status))
        .child(v_flex().flex_1().min_w(0)
          .child(div().font_medium().child(item.title))
          .child(div().id("forge-detail").text_size(11).text_color(t.dim).child(item.detail)
            .when(Boolean(item.time), (el) => el.tooltip(exact(item.time))))))
      .child(body);
  }
}

export default class ForgePanel extends View {
  init(_props, cx) {
    const p = props() ?? {};
    this.handle = cx.focus_handle();
    if (p.part === "actions") { this.actions = new Actions(this, p, cx); this.handle.focus(); return; }
    this.at = 0; this.scroll = ScrollHandle.new();
    this.filter = ""; this.typing = false;
    // per repo root: expanded sections, notify baselines
    this.expandedBy = new Map(); this.baseline = new Map();
    this.popup = null; // "help" | "sort"
    this.notifying = new Set(stored(`${MOD}.notify`, []));
    // loaded once per repo, then only on r
    this.loader = new Loader(async (dir) => marked(await forge.load(dir)), { reset: () => { this.at = 0; this.filter = ""; this.typing = false; } });
    const sort = localStorage.getItem(`${MOD}.sort`);
    this.sort = SORTS.includes(sort) ? sort : SORTS[0];
    this.was = panelShown();
    this.focusSeen = shared(`${MOD}.focus`); this.focusedAt = 0;
    cx.timer.every(1000, (cx) => this.tick(cx));
    cx.timer.every(200, (cx) => this.watch(cx));
    // opted-in repos poll while the app runs, shown or not
    if (!checking()) cx.timer.every(POLL, (cx) => { for (const root of this.notifying) this.poll(root, cx); });
    // pane.go onto the panel (focusable in mod.json) and a dialog closing send "focus"
    // and keys.json bindings in "mod:gh-status" send the named actions
    cx.spawn(async (cx) => {
      for (;;) {
        const command = await nextCommand();
        if (command === "focus") this.handle.focus();
        else this.act(command, cx);
      }
    });
  }

  watch(cx) {
    const vis = panelShown(), now = Date.now();
    if (vis && !this.was) this.handle.focus();
    this.was = vis;
    const has = this.handle.is_focused();
    if (has) this.focusedAt = now;
    if (has !== this.hasFocus) { this.hasFocus = has; cx.notify(); }
    // the panel key on an open panel: focus it, or close it when it was focused just before the prefix
    const sig = shared(`${MOD}.focus`);
    if (sig !== this.focusSeen) {
      this.focusSeen = sig;
      // shortcut: "was focused" means within the last 3s (the prefix popup takes the keyboard meanwhile)
      if (vis && now - this.focusedAt < 3000) run("layout.hide", { id: "panel" });
      else if (vis) this.handle.focus();
    }
  }

  entries(data = this.data) {
    return entries(data?.groups ?? [], this.sort, this.expandedFor(data?.root), { filter: this.filter, branch: branch() ?? data?.branch });
  }

  expandedFor(root) {
    if (!root) return new Set();
    if (!this.expandedBy.has(root)) this.expandedBy.set(root, new Set(stored(`${MOD}.expanded.${root}`, [])));
    return this.expandedBy.get(root);
  }

  // the first poll of a repo only sets its baseline; the panel shows the newer load, unseen rows kept
  async poll(root, cx) {
    try {
      const ticket = this.loader.ticket(), data = await forge.load(root);
      // half an answer would report the missing half as news next time
      if (data.problem) return;
      if (this.loader.put(marked(data), ticket)) cx.notify();
      for (const a of alerts(this.baseline.get(root), data.groups)) notify({ title: a.title, body: `${data.name}: ${a.body}`, level: a.level });
      this.baseline.set(root, snapshot(data.groups));
    } catch {
      // offline or signed out: try again next poll
    }
  }

  toggleNotify(cx) {
    const data = this.data;
    if (!data) return;
    if (this.notifying.delete(data.root)) this.baseline.delete(data.root);
    else { this.notifying.add(data.root); this.poll(data.root, cx); }
    localStorage.setItem(`${MOD}.notify`, JSON.stringify([...this.notifying]));
  }

  quick(item, action, cx) {
    if (!item || !this.data) return;
    const { forge, root, name } = this.data;
    actions(item, { forge, root, name }, host).find((a) => a.name === action)?.go(cx);
  }

  selectable(all = this.entries()) { return all.filter((e) => e.type === "item" || e.type === "more"); }

  get data() { return machine() ? null : this.loader?.data ?? null; }
  get error() { return machine() ? ELSEWHERE : this.loader?.error ?? null; }
  get loading() { return this.loader?.loading ?? false; }
  get dir() { return this.loader?.dir ?? null; }
  cached(dir) { return this.loader.cached(dir); }

  tick(cx) {
    // loads follow the layout, not the window: Wayland reports a covered window as not visible
    if (!panelShown() || machine()) return;
    const moved = this.loader.focus(cwd());
    if (moved === "load") this.refresh(cx);
    else if (moved || (this.data && updatedAgo(this.data.at) !== this.shownAgo)) cx.notify(); // the label moves once a minute
  }

  refresh(cx, dir = cwd()) {
    if (machine()) return;
    const seq = this.loader.begin(dir);
    if (seq === null) return;
    cx.spawn(async (cx) => {
      const before = this.data;
      await this.loader.finish(seq, dir);
      // a fresh load fades in: one frame hidden, then the transition runs to shown
      if (this.data && this.data !== before) { if (!this.data.problem) saw(this.data); this.hidden = true; cx.notify(); await cx.sleep(16); this.hidden = false; }
      cx.notify();
    });
    cx.notify();
  }

  showActions(item, start) {
    if (!item || !this.data) return;
    const { forge, root, name, fj } = this.data;
    openOverlay({ mod: MOD, kind: "dialog", width: 560, height: 560, props: { part: "actions", item, ctx: { forge, root, name, fj }, start } });
  }

  toggle(label) {
    const root = this.data?.root, open = this.expandedFor(root);
    if (!root) return;
    if (!open.delete(label)) open.add(label);
    localStorage.setItem(`${MOD}.expanded.${root}`, JSON.stringify([...open]));
  }

  setSort(sort) {
    this.sort = sort; this.popup = null;
    localStorage.setItem(`${MOD}.sort`, sort);
  }

  // a named action, from a default key or a keys.json "mod:gh-status" binding
  act(name, cx) {
    const rows = this.selectable(), cur = rows[this.at], item = cur?.type === "item" ? cur.item : null;
    switch (name) {
      case "down": this.at = Math.min(rows.length - 1, this.at + 1); break;
      case "up": this.at = Math.max(0, this.at - 1); break;
      case "actions": if (cur?.type === "more") this.toggle(cur.label); else this.showActions(cur?.item); break;
      case "open": if (item) cx.open_url(item.url); break;
      case "ask": if (item) this.showActions(item, "ask"); break;
      case "repo": if (this.data?.url) cx.open_url(this.data.url); break;
      case "copy": this.quick(item, "copy", cx); break;
      case "rerun": this.quick(item, "rerun", cx); break;
      case "filter": this.typing = true; this.popup = null; break;
      case "notify": this.toggleNotify(cx); break;
      case "sort": this.setSort(nextSort(this.sort)); break;
      case "refresh": this.refresh(cx); break;
      case "help": this.popup = this.popup === "help" ? null : "help"; break;
      case "close": if (this.popup) this.popup = null; else { this.filter = ""; this.typing = false; } break;
      default: return false;
    }
    const all = this.entries(), after = this.selectable(all);
    this.at = Math.max(0, Math.min(this.at, after.length - 1));
    // keep the selected row in view
    const index = all.indexOf(after[this.at]);
    if (index >= 0) this.scroll.scroll_to_item(index);
    cx.notify();
    return true;
  }

  key(e, cx) {
    // while typing a filter, keys are text (arrows still move)
    const typed = this.typing && this.popup !== "help" ? typeFilter(this.filter, e) : null;
    if (typed) {
      this.filter = typed.text; this.typing = typed.typing; this.at = 0;
      this.scroll.scroll_to_item(0);
      cx.stop_propagation(); cx.notify();
      return;
    }
    const name = keyAction(e, KEYS, Boolean(this.popup || this.filter));
    if (name && this.act(name, cx)) cx.stop_propagation();
  }

  // the shortcuts sheet, drawn over the list; ? or Esc closes it
  helpView(t) {
    return v_flex().absolute().top(40).left(10).right(10).p(14).gap(6).rounded(8).border_1().border_color(t.border).bg(t.raised)
      .child(h_flex().pb(4).child(div().flex_1().font_medium().child("Shortcuts")).child(div().text_size(11).text_color(t.dim).child("? or Esc")))
      .children(KEYS.map(([keys, name, label]) => h_flex().gap(10).items_center().text_size(12)
        .child(h_flex().w(76).flex_none().gap(4).children(keys.map((k) => div().px(5).rounded(4).border_1().border_color(t.border)
          .text_size(10.5).text_color(t.muted).child(KEY_LABELS[k] ?? k))))
        .child(div().flex_1().min_w(0).truncate().child(label))
        .child(div().w(56).flex_none().text_right().text_size(10.5).text_color(t.dim).child(name))))
      .child(div().pt(6).text_size(11).text_color(t.dim).child(`Rebind: keys.json "mod:${MOD}": { "x": "${MOD}.<action>" }`));
  }

  // a selectable row: highlighted fully only while the panel has the keyboard
  selectableRow(id, index, t) {
    const on = index === this.at;
    return v_flex().id(id).relative().px(8).py(3).flex_none().rounded(6).cursor_pointer()
      .when(on, (el) => el.bg(this.hasFocus ? t.selected : t.hover))
      .hover((s) => s.bg(t.hover))
      .child(div().id(`${id}-mark`).absolute().left(0).top(4).bottom(4).w(2).rounded(1).bg(t.accent)
        .opacity(on && this.hasFocus ? 1 : 0).transition("opacity", { duration: 120, easing: "ease-out" }));
  }

  row(entry, index, t, fresh) {
    const item = entry.item;
    return this.selectableRow(`forge-${item.key}`, index, t)
      .on_click((_e, cx) => { this.at = index; this.handle.focus(); this.showActions(item); cx.notify(); })
      .child(h_flex().gap(8).items_center()
        .child(h_flex().w(12).flex_none().relative().child(glyph(t, item.status))
          .when(fresh.has(item.key), (el) => el.child(div().absolute().top(-1).left(-6).size(5).rounded(3).bg(t.accent)
            .loop("opacity", { from: 0.4, to: 1, period: 1600 }))))
        .child(div().flex_1().min_w(0).truncate().child(item.title))
        .when(entry.here, (el) => el.child(div().flex_none().text_size(10.5).text_color(t.accent).child("this branch"))))
      .child(div().id(`forge-when-${item.key}`).pl(20).text_size(11).text_color(t.dim).truncate().child(item.detail)
        .when(Boolean(item.time), (el) => el.tooltip(exact(item.time))));
  }

  more(entry, index, t) {
    return this.selectableRow(`forge-more-${entry.label}`, index, t).ml(20).text_size(11).text_color(t.muted)
      .on_click((_e, cx) => { this.at = index; this.toggle(entry.label); this.handle.focus(); cx.notify(); })
      .child(entry.open ? "Show less" : `Show ${entry.hidden} more`);
  }

  part(e, t) {
    return h_flex().px(8).pt(e.first ? 6 : 14).pb(4).mt(e.first ? 0 : 8).gap(8).items_center().flex_none()
      .when(!e.first, (el) => el.border_t(1).border_color(t.border))
      .child(svg(`mods/${MOD}/${e.icon}.svg`).size(13).flex_none().text_color(t.foreground))
      .child(div().flex_1().font_semibold().child(e.title))
      .child(div().px(6).rounded(8).bg(t.raised).text_size(10.5).text_color(t.muted).child(String(e.count)));
  }

  header(e, t) {
    return h_flex().px(8).pl(29).pt(8).pb(2).text_size(10.5).font_medium().text_color(t.muted)
      .child(div().flex_1().child(e.label.toUpperCase())).child(div().pr(6).text_color(t.dim).child(String(e.count)));
  }

  render(cx) {
    const t = theme();
    if (this.actions) return this.actions.render(t);
    // another folder: its cached repo at once, else a spinner until tick() loads it (render can't)
    const dir = cwd(), elsewhere = !machine() && panelShown() && dir !== this.dir;
    const data = elsewhere ? this.cached(dir) ?? null : this.data;
    const stale = elsewhere && !data;
    const starting = stale || (!this.data && !this.error);
    let index = 0;
    const fresh = data?.unseen ?? new Set();
    const body = starting ? [] : this.entries(data).map((e) => e.type === "part" ? this.part(e, t) : e.type === "header" ? this.header(e, t)
      : e.type === "more" ? this.more(e, index++, t) : this.row(e, index++, t, fresh));
    const empty = emptyState({ error: this.error, data: this.data, filter: this.filter });
    const bell = Boolean(data) && this.notifying.has(data.root);
    const updated = data ? updatedAgo(data.at) : "";
    this.shownAgo = updated;
    const sortChip = div().flex_none()
      .child(h_flex().id("forge-sort").px(6).py(1).gap(4).items_center().rounded(4).border_1().border_color(t.border)
        .text_size(10.5).text_color(t.muted).cursor_pointer().hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => { this.popup = this.popup === "sort" ? null : "sort"; cx.notify(); })
        .child(`sort: ${this.sort}`).child(this.popup === "sort" ? "▴" : "▾"));
    return v_flex().id("forge-panel").relative().size_full().min_h(0).overflow_hidden().text_color(t.foreground).text_size(12.5)
      .track_focus(this.handle)
      .on_key_down((e, cx) => this.key(e, cx))
      .on_mouse_down("left", () => this.handle.focus())
      .child(h_flex().h(32).flex_none().px(14).gap(8).items_center()
        .child(svg(`mods/${MOD}/${data?.forge ?? "github"}.svg`).size(14).flex_none().text_color(t.muted))
        .child(div().id("forge-repo").font_medium().text_color(this.hasFocus ? t.foreground : t.muted).cursor_pointer()
          .hover((s) => s.text_color(t.foreground))
          .on_click((_e, cx) => { this.act("repo", cx); })
          .child(`${data?.forge === "forgejo" ? "Forgejo" : "GitHub"}${data?.url ? " ↗" : ""}`))
        .child(div().flex_1().min_w(0).truncate().text_size(11).text_color(t.muted).child(data?.name ?? ""))
        .when(bell, (el) => el.child(div().id("forge-bell").flex_none().tooltip("Notifying: n turns it off")
          .child(svg(`mods/${MOD}/bell.svg`).size(12).text_color(t.muted))))
        .when(Boolean(data), (el) => el.child(sortChip))
        .child(div().id("forge-updated").text_size(11).text_color(t.dim).child(this.loading || stale ? "…" : updated)
          .when(Boolean(data), (el) => el.tooltip(exact(data.at)))))
      .when(this.typing || Boolean(this.filter), (el) => el.child(h_flex().h(26).flex_none().mx(10).px(8).gap(6).items_center().rounded(5)
        .border_1().border_color(this.typing ? t.input : t.border).text_size(11.5)
        .child(div().text_color(t.muted).child("/"))
        .child(div().flex_1().min_w(0).truncate().child(`${this.filter}${this.typing ? "▏" : ""}`))
        .child(div().text_size(10.5).text_color(t.dim).child(this.typing ? "↵ keep · Esc clear" : "Esc clear"))))
      .child(starting && (this.dir || stale)
        ? v_flex().flex_1().min_h(0).items_center().justify_center()
          .child(spinner(t, 22))
        : div().flex_1().min_h(0).relative()
          .child(v_flex().id("forge-list").absolute().inset_0().overflow_y_scroll().track_scroll(this.scroll).p(6)
            .opacity(this.hidden ? 0 : 1).transition("opacity", { duration: 220, easing: "ease-out" })
            .when(Boolean(data?.problem), (el) => el.child(div().px(8).py(4).text_size(11).text_color(t.ansi1).child(data.problem)))
            .children(body)
            .when(!body.length, (el) => el.child(div().p(8).text_color(empty.alarm ? t.ansi1 : t.dim).child(empty.text))))
          .child(Scrollbar.vertical("forge-list").absolute().inset_0()))
      .child(h_flex().flex_none().px(14).py(6).border_t(1).border_color(t.border).text_size(11).text_color(t.dim)
        .child(div().id("forge-help").cursor_pointer().hover((s) => s.text_color(t.muted))
          .on_click((_e, cx) => { this.act("help", cx); })
          .child("? shortcuts"))
        .child(div().flex_1())
        .when(Number.isFinite(data?.took), (el) => el.child(div().pr(8).child(`loaded ${seconds(data.took)}`)))
        .child(div().child(`v${VERSION}`)))
      .when(this.popup === "help", (el) => el.child(this.helpView(t)))
      .when(Boolean(data) && this.popup === "sort", (el) => el.child(this.menuView(t)));
  }

  // the sort menu, drawn as the panel's last child so it paints over the list
  menuView(t) {
    return v_flex().absolute().top(30).right(10).w(160).p(4).gap(1).rounded(8).border_1().border_color(t.border).bg(t.raised)
      .children(SORTS.map((v, i) => h_flex().id(`sort-${i}`).h(26).px(8).items_center().rounded(5).cursor_pointer()
        .when(v === this.sort, (el) => el.bg(t.selected)).hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => { this.setSort(v); cx.stop_propagation(); cx.notify(); })
        .child(v)));
  }
}
