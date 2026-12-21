# contributing

## set up

Needs Node.js (with `node --test`) and herdr-app. No packages to install.

```sh
make test      # run the tests
make install   # install into herdr-app and check it loads
```

herdr-app reloads the mod when its files change. `herdr-app status | jq -c .errors` shows load errors.

## changes

- branch off `main` (`feat/…`, `fix/…`) and open a pull request; CI runs the tests
- Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `ci:`
- keep logic out of `mods/gh-status/main.js` so it can be tested, and add a test for new logic
- run `make coverage` before pushing and keep coverage where it is
- update the README when keys, sections, setup or limits change
- keep it read-only; anything that writes must ask first

## layout

See the README's layout section for what each file in `mods/gh-status/` does.
