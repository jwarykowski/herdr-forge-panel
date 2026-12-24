# herdr-forge-panel

herdr-app mod `gh-status`: a side panel, plain ES modules, no dependencies, no build step.

## commands

- `make test`: node:test over `test/`
- `make spec`: checks `spec/` against the tests with provenspec
- `make coverage`: the same, with coverage of `mods/gh-status/`
- `make install`: copies `mods/gh-status/` into `~/.config/herdr-app/mods/gh-status`, runs `herdr-app check`
- after installing, `herdr-app status | jq -c .errors` must print `[]`
- `make preview`: renders `preview/card.html` to `preview.png` (herdr.dev's card) with headless Chrome (`CHROME=` to point at it); made-up data only, and update the card when the panel's look changes

## code

- only `mods/gh-status/main.js` imports `herdr` and `gpui` (herdr-app's runtime), so tests can't load it; put logic in the other modules and test it there
- the data comes from mods/gh-status/forges.js (`gh` for GitHub, the Forgejo API with `fj`'s token); what to show comes from the repo's `origin` remote
- herdr-app's APIs: `~/.config/herdr-app/herdr.d.ts` and `gpui-kit.d.ts`; read them before using a call
- `render()` runs often and `watch()` every 200ms: no I/O there
- read-only: the only write is a re-run, and it asks first
- match the surrounding style; comments only for the non-obvious, one terse line
- Australian English in prose and comments; identifiers keep their own spelling

## spec

`spec/` is a provenspec bundle drafted from this code: requirements, scenarios and open questions, draft until a person confirms them. Keep it in step when behaviour changes. A new test's name starts with its own scenario ID (`SC-<AREA>-<NAME>`), with that scenario in `spec/features/`; after an acceptance criterion's text changes, `provenspec pin spec --only <SC>`.

## adding it to someone's setup

Follow herdr-app's own `~/.config/herdr-app/AGENTS.md` ("Layouts and mods other people made"):

- read `RECIPE.md` and every file in `mods/gh-status/` first; tell the person it runs `gh`, `git`, and for Forgejo `fj`, `jq` and `curl` with `fj`'s token, and reaches github.com and the Forgejo host
- copy `mods/gh-status/` to `~/.config/herdr-app/mods/gh-status` as real files (or `make install` from a clone), never a symlink; rename it if the name is taken
- merge this repo's `keys.json` into theirs and ask before replacing a key they use. Never write a fresh keys.json with only these keys: any edited keys.json replaces all of herdr-app's default shortcuts
- place it in a layout as the block id `github` in a stack id `panel-body` inside a node id `panel` (the README's install section has the snippet): it loads only there, never in a plain tab
- opening or toggling it is the person's own key binding (it listens for the shared key `gh-status.focus`); see `RECIPE.md` "watch out"
- `herdr-app check ~/.config/herdr-app/mods/gh-status`, then `herdr-app status | jq -c .errors` must print `[]`

When the mod changes, keep `RECIPE.md`, `keys.json` and the README's install section in step with it.

## safety

- Never print, log or pass the Forgejo token in argv; it goes to curl as a header on stdin.
- keep `.github/workflows/pull-request.yml` passing: it runs `node --test`
