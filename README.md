# herdr-forge-panel

A herdr-app side panel for the focused repo's pull requests and Actions runs, on GitHub (through `gh`) or Forgejo (through its API, with `fj`'s login).

- sections: my pull requests, review requested, drafts, other open, runs on your branches, runs on the default branch
- each repo loads once, the first time the panel shows it; `r` reloads
- `j`/`k` move, `enter` quick actions, `a` ask AI, `o` open, `s` sort, `r` refresh
- quick actions: open, copy link, check out, diff, failing checks or log, watch, rerun, and review, ask or fix with any AI tool herdr-app finds installed

## install

Needs `gh` for GitHub repos, and `fj`, `jq` and `curl` for Forgejo.

```sh
make install
```

This copies `mod/` into `~/.config/herdr-app/mods/gh-status`. Then add the panel to a layout's `panel-body` stack:

```json
{ "id": "github", "type": "block", "content": { "mod": "gh-status", "props": { "bare": true } } }
```

## layout

- `mod/main.js`: the view (panel and dialog), the only file that imports `herdr` and `gpui`
- `mod/forges.js`: GitHub and Forgejo loaders, sections, checks
- `mod/rows.js`: rows, show more and sorting
- `mod/actions.js`: quick actions and AI tools
- `mod/util.js`: shared helpers

## test

```sh
make test
```
