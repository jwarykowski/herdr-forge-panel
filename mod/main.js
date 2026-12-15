// Forge panel for the focused pane's repo (GitHub through gh, Forgejo through its API with
// forgejo-cli's login): your pull requests, reviews waiting on you, drafts, other open ones, and
// the latest runs on your branches and the default branch. Lives in the right panel stack as
// the "github" block; ctrl+b g shows it. j/k move, enter quick actions, a ask AI, o open, s sort,
// r refresh. Each repo loads once, when first shown; r reloads it. The same mod, opened with
// props.part = "actions", is the quick actions dialog.
import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex, Scrollbar, TextareaState, Textarea } from "gpui-base";
import { spaces, panes, focused, exec, layout, theme, window, run, props, openOverlay, closeOverlay, shared, nextCommand, knownAgents } from "herdr";
import { NO_FORGE, statusGlyph, updatedAgo } from "./util.js";
import { forges } from "./forges.js";
import { PARTS, SORTS, entries, nextSort } from "./rows.js";
import { actions } from "./actions.js";

const MOD = "gh-status";
const MAX_CHECKS = 8;
const forge = forges(exec);
const host = { exec, run };
const statusColour = { fail: "ansi1", pass: "ansi2", pending: "working", none: "dim" };
const glyph = (t, status) => div().w(12).flex_none().text_color(t[statusColour[status]]).child(statusGlyph[status]);
const spinner = (t, size) => svg("mods/workspace-chrome/spinner.svg").size(size).text_color(t.muted).spin(900);

function cwd() {
  const f = focused(), pane = f?.pane ? panes().find((p) => p.pane === f.pane) : null;
  return pane?.cwd || f?.cwd || spaces().find((s) => s.active)?.folder || null;
}

const findNode = (n, id) => (n?.id === id ? n : (n?.children ?? []).reduce((hit, c) => hit ?? findNode(c, id), null));

function panelShown() {
  const root = layout(), panel = findNode(root, "panel"), body = findNode(root, "panel-body");
  return Boolean(panel && !panel.hidden && body?.active === "github");
}

const shown = () => panelShown() && window()?.visible !== false;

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
    const start = p.start && this.list.find((a) => a.key === p.start && a.prompt);
    if (start) this.pick(start, cx);
    cx.spawn(async (cx) => {
      try { this.checks = await forge.checks(p.item, p.ctx); } catch (e) { this.checksError = String(e.message ?? e); }
      // refill an untouched prompt now the failing checks are known
      if (this.editing && this.prompt.value() === this.untouched) this.prompt.set_value(this.untouched = this.editing.prompt(this.checks));
      cx.notify();
    });
  }

  close() { closeOverlay(this.p.overlay); }

  pick(a, cx) {
    if (!a.prompt) { this.close(); a.go(cx); return; }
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
      const hit = this.list.find((a) => a.key === k);
      if (hit) this.pick(hit, cx);
      else if (k === "j" || k === "down") this.at = Math.min(this.list.length - 1, this.at + 1);
      else if (k === "k" || k === "up") this.at = Math.max(0, this.at - 1);
      else if (k === "enter") this.pick(this.list[this.at], cx);
      else if (k === "escape") this.close();
      else return;
    }
    cx.stop_propagation();
    cx.notify();
  }

  checksView(t) {
    const label = div().text_size(10.5).font_medium().text_color(t.muted).child(this.p.item.kind === "pr" ? "CHECKS" : "JOBS");
    const note = (text) => v_flex().gap(4).child(label).child(div().text_size(11).text_color(t.dim).child(text));
    if (this.checksError) return note(this.checksError);
    if (!this.checks) return v_flex().gap(4).child(label).child(h_flex().gap(6).items_center().text_size(11).text_color(t.dim)
      .child(spinner(t, 11)).child("Loading"));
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
        .child(v_flex().id("forge-checks").flex_1().min_h(0).overflow_y_scroll().child(this.checksView(t)))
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
          .child(div().text_size(11).text_color(t.dim).child(item.detail))))
      .child(body);
  }
}

export default class ForgePanel extends View {
  init(_props, cx) {
    const p = props() ?? {};
    this.handle = cx.focus_handle();
    if (p.part === "actions") { this.actions = new Actions(this, p, cx); this.handle.focus(); return; }
    this.data = null; this.error = null; this.loading = false; this.dir = null; this.at = 0;
    this.seq = 0; this.expanded = new Set();
    // loaded once per repo, then only on r: folder -> repo root, repo root -> data
    this.roots = new Map(); this.cache = new Map();
    const sort = localStorage.getItem(`${MOD}.sort`);
    this.sort = SORTS.includes(sort) ? sort : SORTS[0];
    this.was = panelShown();
    this.focusSeen = shared(`${MOD}.focus`); this.focusedAt = 0;
    cx.timer.every(1000, (cx) => this.tick(cx));
    cx.timer.every(200, (cx) => this.watch(cx));
    // pane.go onto the panel (focusable in mod.json) sends "focus"
    cx.spawn(async () => { for (;;) if ((await nextCommand()) === "focus") this.handle.focus(); });
  }

  watch(cx) {
    const vis = panelShown(), now = Date.now();
    if (vis && !this.was) this.handle.focus();
    this.was = vis;
    const has = this.handle.is_focused();
    if (has) this.focusedAt = now;
    if (has !== this.hasFocus) { this.hasFocus = has; cx.notify(); }
    // ctrl+b g on an open panel: focus it, or close it when it was focused just before the prefix
    const sig = shared(`${MOD}.focus`);
    if (sig !== this.focusSeen) {
      this.focusSeen = sig;
      // shortcut: "was focused" means within the last 3s (the prefix popup takes the keyboard meanwhile)
      if (vis && now - this.focusedAt < 3000) run("layout.hide", { id: "panel" });
      else if (vis) this.handle.focus();
    }
  }

  entries(data = this.data) { return entries(data?.groups ?? [], this.sort, this.expanded); }

  selectable() { return this.entries().filter((e) => e.type === "item" || e.type === "more"); }

  cached(dir) { return this.cache.get(this.roots.get(dir)); }

  tick(cx) {
    if (!shown()) return;
    const dir = cwd();
    if (dir !== this.dir) {
      const hit = this.cached(dir);
      if (!hit) return this.refresh(cx, dir);
      if (hit !== this.data) { this.seq++; this.loading = false; this.data = hit; this.error = null; this.at = 0; this.expanded = new Set(); }
      this.dir = dir;
      cx.notify();
    } else if (this.data && updatedAgo(this.data.at) !== this.shownAgo) cx.notify(); // the label moves once a minute
  }

  refresh(cx, dir = cwd()) {
    if (!dir) return;
    const moved = dir !== this.dir;
    if (this.loading && !moved) return;
    // a new folder drops the old view at once; a late answer for the old one is ignored
    const seq = ++this.seq;
    this.dir = dir; this.loading = true;
    if (moved) { this.data = null; this.error = null; this.at = 0; this.expanded = new Set(); }
    cx.spawn(async (cx) => {
      try {
        const data = await forge.load(dir);
        this.roots.set(dir, data.root); this.cache.set(data.root, data);
        if (this.seq === seq) { this.data = data; this.error = null; }
      } catch (e) {
        if (this.seq === seq) this.error = String(e.message ?? e);
      } finally {
        if (this.seq === seq) this.loading = false;
        cx.notify();
      }
    });
    cx.notify();
  }

  showActions(item, start) {
    if (!item || !this.data) return;
    const { forge, root, name, fj } = this.data;
    openOverlay({ mod: MOD, kind: "dialog", width: 520, height: 560, props: { part: "actions", item, ctx: { forge, root, name, fj }, start } });
  }

  toggle(label) {
    if (this.expanded.has(label)) this.expanded.delete(label);
    else this.expanded.add(label);
  }

  cycleSort() {
    this.sort = nextSort(this.sort);
    localStorage.setItem(`${MOD}.sort`, this.sort);
  }

  key(e, cx) {
    const rows = this.selectable(), k = e.key, cur = rows[this.at];
    if (k === "j" || k === "down") this.at = Math.min(rows.length - 1, this.at + 1);
    else if (k === "k" || k === "up") this.at = Math.max(0, this.at - 1);
    else if (k === "enter" || k === "space") { if (cur?.type === "more") this.toggle(cur.label); else this.showActions(cur?.item); }
    else if (k === "o") { if (cur?.type === "item") cx.open_url(cur.item.url); }
    else if (k === "a") { if (cur?.type === "item") this.showActions(cur.item, "a"); }
    else if (k === "s") this.cycleSort();
    else if (k === "r") this.refresh(cx);
    else return;
    this.at = Math.max(0, Math.min(this.at, this.selectable().length - 1));
    cx.stop_propagation();
    cx.notify();
  }

  // a selectable row: highlighted fully only while the panel has the keyboard
  selectableRow(id, index, t) {
    return v_flex().id(id).px(8).py(3).flex_none().rounded(6).cursor_pointer()
      .when(index === this.at, (el) => el.bg(this.hasFocus ? t.selected : t.hover))
      .hover((s) => s.bg(t.hover));
  }

  row(item, index, t) {
    return this.selectableRow(`forge-${item.key}`, index, t)
      .on_click((_e, cx) => { this.at = index; this.handle.focus(); this.showActions(item); cx.notify(); })
      .child(h_flex().gap(8).items_center().child(glyph(t, item.status)).child(div().flex_1().min_w(0).truncate().child(item.title)))
      .child(div().pl(20).text_size(11).text_color(t.dim).truncate().child(item.detail));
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
    // switching repo: hide the old repo in this frame; tick() loads the new one (render can't)
    // another folder: its cached repo at once, else a spinner until tick() loads it (render can't)
    const dir = cwd(), elsewhere = shown() && dir !== this.dir;
    const data = elsewhere ? this.cached(dir) ?? null : this.data;
    const stale = elsewhere && !data;
    const starting = stale || (!this.data && !this.error);
    let index = 0;
    const body = starting ? [] : this.entries(data).map((e) => e.type === "part" ? this.part(e, t) : e.type === "header" ? this.header(e, t)
      : e.type === "more" ? this.more(e, index++, t) : this.row(e.item, index++, t));
    const empty = this.error || (this.data ? "Nothing open" : "No folder");
    const updated = data ? updatedAgo(data.at) : "";
    this.shownAgo = updated;
    const sortChip = div().id("forge-sort").px(6).py(1).rounded(4).border_1().border_color(t.border).text_size(10.5).text_color(t.muted)
      .cursor_pointer().hover((s) => s.bg(t.hover))
      .on_click((_e, cx) => { this.cycleSort(); cx.notify(); })
      .child(`sort: ${this.sort}`);
    return v_flex().id("forge-panel").relative().size_full().min_h(0).overflow_hidden().text_color(t.foreground).text_size(12.5)
      .track_focus(this.handle)
      .on_key_down((e, cx) => this.key(e, cx))
      .on_mouse_down("left", () => this.handle.focus())
      .child(h_flex().h(32).flex_none().px(14).gap(8).items_center()
        .child(svg(`mods/${MOD}/${data?.forge ?? "github"}.svg`).size(14).flex_none().text_color(t.muted))
        .child(div().font_medium().text_color(this.hasFocus ? t.foreground : t.muted).child(data?.forge === "forgejo" ? "Forgejo" : "GitHub"))
        .child(div().flex_1().min_w(0).truncate().text_size(11).text_color(t.muted).child(data?.name ?? ""))
        .when(Boolean(data), (el) => el.child(sortChip))
        .child(div().text_size(11).text_color(t.dim).child(this.loading || stale ? "…" : updated)))
      .child(starting && (this.dir || stale)
        ? v_flex().flex_1().min_h(0).items_center().justify_center()
          .child(spinner(t, 22))
        : div().flex_1().min_h(0).relative()
          .child(v_flex().id("forge-list").absolute().inset_0().overflow_y_scroll().p(6)
            .children(body)
            .when(!body.length, (el) => el.child(div().p(8).text_color(this.error && this.error !== NO_FORGE ? t.ansi1 : t.dim).child(empty))))
          .child(Scrollbar.vertical("forge-list").absolute().inset_0()))
      .child(div().flex_none().px(14).py(6).border_t(1).border_color(t.border).text_size(11).text_color(t.dim)
        .child("j/k move · ↵ actions · a ask AI · o open · s sort · r refresh"));
  }
}
