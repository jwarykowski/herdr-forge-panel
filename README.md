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

- show the panel with the key you bound to it (see [install](#install)); `?` lists its shortcuts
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
- the 40 newest open pull requests on GitHub, plus up to 40 of yours and 40 waiting on your review; the 200 newest on Forgejo
- in a fork, GitHub's pull requests come from the repo `gh` picks (`gh repo set-default` changes it), which may not be `origin`
- GitHub means github.com: GitHub Enterprise and ssh host aliases such as `github.com-work` aren't recognised
- only repos on this machine: a terminal on another one says so
- when one section fails to load, the others still show and the panel says what failed

## install

Needs herdr-app (made and tested on 0.1.21). Node.js 22 or later is only for the tests.

```sh
git clone https://code.warykowski.io/jwarykowski/herdr-forge-panel.git
cd herdr-forge-panel
make install
```

This copies `mods/gh-status/` into `~/.config/herdr-app/mods/gh-status` (real files: herdr-app won't follow a symlinked mod's relative imports) and runs `herdr-app check` on it. By hand, copy the `mods/gh-status/` folder there yourself.

Then:

1. Merge `keys.json` into `~/.config/herdr-app/keys.json`: it adds a `mod:gh-status` section so `ctrl+h/j/k/l` leave the panel like they leave a terminal. Keep your own keys if they clash.
2. Add it to a layout under `~/.config/herdr-app/layouts/`. It only loads while it is the active child (id `github`) of a stack with id `panel-body`, inside a node with id `panel` that isn't hidden, so it won't load in a plain tab. Put this beside the terminals, for example as the last child of the layout's top row:

   ```json
   { "id": "panel", "type": "column", "size": { "px": 368 }, "hidden": true, "children": [
       { "id": "panel-body", "type": "stack", "active": "github", "children": [
         { "id": "github", "type": "block", "content": { "mod": "gh-status" } }
       ] }
     ] }
   ```

   If the layout already has a `panel-body` stack, add just the `github` block to it.
3. Bind a key to show and hide it, in the `global` section of `keys.json`: `"ctrl-shift-g": "layout.toggle:panel"`. The panel takes the keyboard when it opens. If its stack holds other blocks too, pick this one first: `herdr-app do layout.select '{"stack": "panel-body", "child": "github"}'`.
4. `herdr-app status | jq -c .errors` prints `[]` when it loaded cleanly.

To update, `git pull` and `make install` again. To uninstall, take the `github` block out of your layout and the `mod:gh-status` section and your key out of `keys.json`, then delete `~/.config/herdr-app/mods/gh-status`.

The panel reaches the network and runs programs: see the setup section above for what it reads. [RECIPE.md](RECIPE.md) describes the build in full, for an agent adding it to a setup or rebuilding it.

## layout

- `mods/gh-status/main.js`: the view (panel and dialog), the only file that imports `herdr` and `gpui`
- `mods/gh-status/forges.js`: GitHub and Forgejo loaders, sections, checks and logs
- `mods/gh-status/rows.js`: rows, show more, sorting and the filter
- `mods/gh-status/actions.js`: quick actions, AI tools and the markdown copy
- `mods/gh-status/changes.js`: unseen dots and what the notify poll reports
- `mods/gh-status/loader.js`: which load wins the view and the per-repo cache
- `mods/gh-status/util.js`: shared helpers and key handling

## test

```sh
make test       # node:test, no dependencies
make coverage   # the same, with line and branch coverage of mods/gh-status/
```

`main.js` (the view) imports herdr-app's runtime, so the tests cover everything else.

## licence

[MIT](LICENSE)
