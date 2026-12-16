# herdr-forge-panel

A herdr-app side panel for the focused repo's pull requests and Actions runs, on GitHub (through `gh`) or Forgejo (through its API, with `fj`'s login).

## what it shows

| section | shows |
|---|---|
| Pull requests | yours, review requested, drafts, then other open ones |
| Actions | runs on your branches, then runs on the default branch |

Pull request rows show age, size and merge readiness: `3d · +240 −12 · 2 approvals · checks pass · mergeable`, or `changes requested`, `needs rebase`, `blocked`, `conflicts`. GitHub works mergeability out lazily, so a fresh pull request may show none until a reload.

Rows for the focused terminal's branch float to the top of their section, marked "this branch" (herdr-app's live branch for the pane, else `git branch --show-current` at load).

A dot beside a row marks what is new, or whose status changed, since the panel last showed that repo. The first load marks nothing.

`enter` on a row opens a dialog with its checks (and, for a failed GitHub run, the last 30 lines of its failed steps) and quick actions: open, copy as markdown, check out, diff, failing checks or log, watch, re-run, and review, ask or fix with any AI tool herdr-app finds installed. AI actions start the chosen tool in a new tab in the repo, with an editable first message.

## setup

Needs `gh` (logged in) for GitHub repos, and `fj` (logged in), `jq` and `curl` for Forgejo. The forge comes from the repo's `origin` remote; there is no config file.

### notifications

Off by default. `n` turns them on for the repo shown (a bell appears in the header) and `n` again turns them off. While herdr-app runs, each such repo is checked every 5 minutes, shown or not, and you get a notification when the checks on one of your pull requests land on pass or fail, or a run on one of your branches fails. The choice is kept across restarts; nothing is checked while the app is closed.

## using it

- `ctrl+b g` shows the panel (with the dotfiles layout); `?` lists its shortcuts
- each repo loads once, the first time the panel shows it; `r` reloads
- `/` filters rows by title, branch or author; `enter` keeps the filter, `Esc` clears it
- `y` copies the row as markdown: `[title](url) — status`
- hover a row's time for the exact timestamp; shown more/less sections are kept per repo; the footer shows how long the load took
- the header's sort menu orders rows by attention, last update or number; the choice is kept
- click "GitHub ↗" (or "Forgejo ↗") to open the repo

### shortcuts

| key | action |
|---|---|
| `j` / `k` | next / previous row |
| `enter` | details and actions, or show more |
| `o` | open the row in the browser |
| `y` | copy the row as markdown |
| `/` | filter rows |
| `a` | ask AI about the row |
| `O` | open the repo in the browser |
| `s` | next sort |
| `R` | re-run a run's failed jobs |
| `n` | notifications for this repo |
| `r` | reload |
| `?` | shortcuts |

Each action has a name (`gh-status.<action>`: `down`, `up`, `actions`, `open`, `copy`, `filter`, `ask`, `repo`, `sort`, `rerun`, `notify`, `refresh`, `help`), so herdr-app's `keys.json` can bind other keys to them. A binding in the `mod:gh-status` section applies while the panel has focus:

```json
{
  "mod:gh-status": { "ctrl-r": "gh-status.refresh", "x": "gh-status.repo" }
}
```

## limits

- Forgejo's API has no Actions re-run, and its job log endpoints 404 on Forgejo 16 for the task ids the panel reads, so `R` and the log tail are GitHub-only
- Forgejo pull requests show conflicts and size, but no approvals, "needs rebase" or "blocked" (`/pulls` doesn't say)
- re-running writes to GitHub, so it asks first, then runs `gh run rerun <id> --failed` in a new tab; everything else is read-only
- up to 40 open pull requests are loaded

## install

```sh
make install
```

This copies `mod/` into `~/.config/herdr-app/mods/gh-status`. Then add the panel to a layout's `panel-body` stack:

```json
{ "id": "github", "type": "block", "content": { "mod": "gh-status", "props": { "bare": true } } }
```

## layout

- `mod/main.js`: the view (panel and dialog), the only file that imports `herdr` and `gpui`
- `mod/forges.js`: GitHub and Forgejo loaders, sections, checks and logs
- `mod/rows.js`: rows, show more, sorting and the filter
- `mod/actions.js`: quick actions, AI tools and the markdown copy
- `mod/changes.js`: unseen dots and what the notify poll reports
- `mod/loader.js`: which load wins the view and the per-repo cache
- `mod/util.js`: shared helpers and key handling

## test

```sh
make test       # node:test, no dependencies
make coverage   # the same, with line and branch coverage of mod/
```

`main.js` (the view) imports herdr-app's runtime, so the tests cover everything else.
