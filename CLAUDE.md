# herdr-forge-panel

herdr-app mod `gh-status`: a side panel, plain ES modules, no dependencies, no build step.

## commands

- `make test`: node:test over `test/`
- `make coverage`: the same, with coverage of `mod/`
- `make install`: tests, copies `mod/` into `~/.config/herdr-app/mods/gh-status`, runs `herdr-app check`
- after installing, `herdr-app status | jq -c .errors` must print `[]`

## code

- only `mod/main.js` imports `herdr` and `gpui` (herdr-app's runtime), so tests can't load it; put logic in the other modules and test it there
- the data comes from mod/forges.js (`gh` for GitHub, the Forgejo API with `fj`'s token); what to show comes from the repo's `origin` remote
- herdr-app's APIs: `~/.config/herdr-app/herdr.d.ts` and `gpui-kit.d.ts`; read them before using a call
- `render()` runs often and `watch()` every 200ms: no I/O there
- read-only: the only write is a re-run, and it asks first
- match the surrounding style; comments only for the non-obvious, one terse line
- Australian English in prose and comments; identifiers keep their own spelling

## safety

- Never print, log or pass the Forgejo token in argv; it goes to curl as a header on stdin.
- keep `.github/workflows/pull-request.yml` passing: it runs `node --test test/`
