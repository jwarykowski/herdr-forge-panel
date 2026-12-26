# gh-status

A side panel for the repo of the focused terminal: its open pull requests and its latest Actions runs, on GitHub or a Forgejo host. Each row has a pass, fail or running glyph, a one-line detail (age, size, approvals, checks, mergeability) and a pulsing dot when it is new or changed since you last looked. `enter` opens a dialog with the row's checks, the failed log tail for a failed GitHub run, and quick actions, including handing the row to an AI tool in a new tab with an editable first message.

![gh-status](preview.png)

## what you see

Text is 12.5px in `t.foreground` unless noted.

- Header, 32px high, 14px side padding: the forge icon (`github.svg` or `forgejo.svg`, 14px, `t.muted`); "GitHub ↗" or "Forgejo ↗" (medium weight, `t.foreground` while the panel has focus, else `t.muted`); the repo name, e.g. `acme/web-app` (11px, `t.muted`, truncated); a 12px bell when notifications are on for this repo; a sort chip `sort: attention ▾` (10.5px, `t.muted`, 1px `t.border`, radius 4); "just now" / "5m ago" (11px, `t.dim`, tooltip with the exact local time `2026-01-02 15:04`, "…" while loading).
- Filter bar, only while filtering: 26px high, 10px side margin, radius 5, border `t.input` while typing else `t.border`, 11.5px; a `/`, the text with a `▏` caret, and "↵ keep · Esc clear".
- List, scrolling with a vertical scrollbar, 6px padding. Two parts in order, each only if it has rows:
  - Part heading: 13px icon (`git-pull-request.svg` or `workflow.svg`), "Pull requests" or "Actions" in semibold, a count pill (10.5px, `t.muted` on `t.raised`, radius 8). The second part has a 1px `t.border` line above it.
  - Section header: uppercase label, 10.5px medium `t.muted`, indented 29px, count on the right in `t.dim`. Pull request sections: My pull requests, Review requested, Drafts, Other open (at most 15). Action sections: Runs on your branches, Runs on `main` (the default branch, by name). Empty sections are left out.
  - Row, radius 6, 8px x 3px padding: a 12px glyph (`✕` fail in `t.ansi1`, `✓` pass in `t.ansi2`, `◐` pending in `t.working`, `·` none in `t.dim`), the title truncated (`#123 fix login redirect`, or `CI · fix login redirect` for a run), and "this branch" (10.5px, `t.accent`) on rows whose branch is the focused terminal's. Below it, indented 20px, 11px `t.dim`: for a pull request `author · 3d · +240 −12 · 2 approvals · checks pass · mergeable` (author only when not yours); for a run `feature/login · running 4m`. Hovering the detail shows the exact time.
  - Unseen dot: 5px `t.accent` circle at the glyph's top left, opacity looping 0.4 -> 1 every 1600ms.
  - Selected row: `t.selected` background and a 2px `t.accent` bar on its left edge while the panel has focus; `t.hover` and no bar when it doesn't. Hover is `t.hover`.
  - "Show 3 more" / "Show less" (11px, `t.muted`, indented 20px) when a section has more than 5 rows.
  - Empty or error text in `t.dim` (unknown errors in `t.ansi1`), e.g. "Not a git repo. Focus a terminal inside one to see its pull requests and runs."
- Footer, 1px `t.border` top, 11px `t.dim`: "? shortcuts" (hover `t.muted`), then `loaded 1.4s` and `v0.4.2` on the right.
- While a repo has nothing to show yet: a centred 22px spinner instead of the list.

Dialog (560 x 560, `t.popover`, radius 8, 16px padding): the part icon with `Pull requests · acme/web-app` and "Esc"; the row's glyph, title and detail; a scrolling CHECKS (or JOBS) list of up to 8 with "N more", failing first; for a failed GitHub run, FAILED STEP LOG: the last 30 lines in the terminal font at 10.5px on `t.background`; then the action list, 28px rows with the key letter, label and a hint ("new tab", "asks first", "edit prompt").

## how it behaves

- Follows the focused pane's folder (pane cwd, else the active space's folder), checked every second while shown. Each repo loads once when first shown, then only on `r` or a notify poll; other repos it has loaded show at once from a per-repo cache. A fresh load fades in over 220ms.
- Keys while focused: `j`/`down`, `k`/`up` move; `enter`/`space` opens the dialog or toggles show more; `o` opens the row; `y` copies `[#123 fix login redirect](url) — failing`; `/` filters on title, branch or author (filtering shows every match, no show more); `a` opens the dialog straight into Ask AI; `O` opens the repo; `s` cycles sort attention -> updated -> number (pull requests only; runs stay newest first); `R` re-runs a failed run; `n` toggles notifications; `r` reloads; `?` shows a shortcuts sheet; `Esc` closes the sheet or menu, else clears the filter. Ctrl and cmd chords are left to keys.json.
- Clicks: a row selects it and opens its dialog; the repo label opens the repo; the sort chip opens a 160px menu; "? shortcuts" opens the sheet; a check in the dialog opens its link.
- Attention sort: fail, pending, pass, none, then most recently updated. Rows on the focused branch float to the top of their section under any sort.
- Unseen dots: rows new or with a changed status since the panel last showed that repo; the first load marks nothing.
- Dialog actions by key: `o` open, `y` copy, then for pull requests `c` check out (`gh pr checkout` / `fj pr checkout` in a new tab), `d` diff (GitHub), `l` failing checks (GitHub, failing), `v` review with AI; for GitHub runs `l` failed log, `w` watch (running), `R` re-run (failing, asks first through the `confirm` dialog); always `a` ask AI; `f` fix with AI when failing. Command tabs open in the repo root, print `[exit N]` and leave a login shell. AI actions show a textarea with a prefilled first message (failing checks filled in once loaded), an AI tool picker (`⌘1`-`⌘9`, remembered), `⌘↵` to start; the tool starts in a new tab named e.g. `review #123`.
- Notifications: `n` adds the shown repo to a remembered list. Every 5 minutes each listed repo reloads, shown or not; you get "Checks passed"/"Checks failed" when one of your pull requests lands on pass or fail, and "Run failed" when a run on your branches fails. The first poll only sets the baseline.
- Toggle signal: when the shared value `gh-status.focus` changes while the panel is shown, it focuses itself, or hides the `panel` node if it had focus in the last 3 seconds.

## built from

- `mod.json`: `{ "place": "none", "title": "GitHub", "focusable": true }`.
- `main.js`: the view, both the panel and the dialog (the same mod opened with `props.part = "actions"`); the only file importing `herdr`, `gpui-kit` and `gpui-base`.
- `forges.js`: loading from GitHub and Forgejo, sections, checks and log; `rows.js`: rows, show more, sort, filter, empty text; `actions.js`: dialog actions and prompts; `changes.js`: unseen rows and notify alerts; `loader.js`: which load wins and the per-repo cache; `util.js`: remote parsing, ages, glyphs, key handling, log tail.
- Icons: `github.svg`, `forgejo.svg`, `git-pull-request.svg`, `workflow.svg`, `bell.svg`, all `currentColor`. The spinner is `mods/workspace-chrome/spinner.svg`.
- `herdr` calls: `spaces`, `panes`, `focused`, `layout`, `theme`, `settings`, `props`, `exec`, `run` (`tab.new`, `layout.hide`, `gh-status.focus`), `openOverlay`/`closeOverlay`, `shared`, `nextCommand` (`focus` and the action names), `knownAgents`, `notify`, `checking`; `localStorage` for sort, AI tool, expanded sections, seen snapshots and the notify list.
- Programs: `git` (`rev-parse --show-toplevel`, `remote get-url origin`, `branch --show-current`); `gh` (`repo view`, `api user`, `pr list --limit 40` three times: open, `author:@me` and `review-requested:@me`, `run list --limit 40`, `pr checks`, `run view --json jobs`, `run view --log-failed`); for Forgejo `sh`, `jq` and `curl` against `https://<host>/api/v1` with the token from forgejo-cli's `keys.json`.
- Layout: a block in a `panel-body` stack with id `github`, e.g. `{ "id": "github", "type": "block", "content": { "mod": "gh-status" } }`.
- `keys.json` (optional): a `mod:gh-status` section binding `ctrl-h/j/k/l` to `pane.go:left/down/up/right`; any key can be bound to `gh-status.<action>`.

## watch out

- It reaches the network (github.com through `gh`, Forgejo hosts through `curl`), runs `git`, `gh`, `sh`, `jq` and `curl`, and reads forgejo-cli's `keys.json` (`~/Library/Application Support/forgejo-cli.forgejo-cli/` on macOS, else `$XDG_DATA_HOME/forgejo-cli/`). The token goes to curl as a header on stdin, never in argv. The only write is a re-run, and it asks first.
- The forge comes from `origin`: `github.com` -> GitHub; any other host must be signed in with `fj auth login` (aliases honoured), else "No GitHub or Forgejo remote". A sign-in counts from the next load.
- One section failing (Actions, say) leaves the rest: the panel shows "Actions: <why>" in `t.ansi1`, 11px, above the list, and neither the unseen dots nor the notify poll take that load as news. A Forgejo 404 for Actions only means they're off.
- A terminal on another machine (its space's `machine` isn't null) shows "This terminal is on another machine": its paths mean nothing here.
- "Shown" means the layout has a visible node `panel` whose `panel-body` stack's active child is `github`. Loads don't wait for the window to be visible: Wayland reports a covered one as not. Other ids and nothing loads. Showing the panel and changing `gh-status.focus` is the user's own key binding's job, outside this mod.
- Limits: 40 newest pull requests on GitHub plus 40 yours and 40 awaiting your review, 200 on Forgejo (5 pages of 40), 40 GitHub runs, 50 Forgejo tasks, 15 Other open, 5 rows per section before show more, 8 checks in the dialog, 30 log lines; latest run per workflow and branch only; Forgejo check statuses only for the first 10 pull requests. Timeouts 20s (60s for the log), curl 15s.
- Forgejo has no re-run or log tail, approvals, "needs rebase" or "blocked". GitHub mergeability may be empty until a reload.
- `render()` runs often and `watch()` every 200ms: no I/O in either. Skip the notify timer when `checking()` is true.
- Copy real files into `mods/gh-status/`; herdr-app refuses a mod's relative imports through a symlink.
- The re-run uses a `confirm` mod taking `title`, `detail` and `command`; AI actions need a tool from `knownAgents()` marked installed.

## done when

- `herdr-app check ~/.config/herdr-app/mods/gh-status` passes and `herdr-app status | jq -c .errors` prints `[]`.
- In a GitHub repo, the panel shows the repo name, Pull requests and Actions parts with counts, and `loaded 1.2s` in the footer.
- Outside a git repo it says "Not a git repo. Focus a terminal inside one…".
- `j`/`k` move the selection with the accent bar; `/fix` narrows rows; `Esc` clears it.
- `s` changes the chip to `sort: updated` and it stays after a restart.
- `enter` on a pull request opens the dialog with CHECKS; `c` opens a tab running the checkout.
- `n` shows the bell, and it is still there after a restart.
- Pressing the user's panel key while the panel has focus hides the panel.
