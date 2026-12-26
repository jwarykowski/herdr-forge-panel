# changelog

## 0.4.2

- a pull request's Forgejo runs show under "Runs on your branches"
- two Forgejo workflows whose jobs share names each show their newest run
- a slow older load no longer replaces a newer one, from another folder of the repo or in the background

## 0.4.1

- a repo loads while the window is covered, rather than saying there is no folder

## 0.4.0

- one section failing no longer blanks the panel: the rest shows, with what failed
- a Forgejo repo with Actions off shows its pull requests
- your own and requested pull requests show however many newer ones there are
- signing in with `fj` takes effect on the next load
- a missing `gh`, `jq` or `curl` is named
- remotes through `ssh.github.com`, and Forgejo on another https port
- a terminal on another machine says so
- titles are escaped when copied as markdown
- MIT licence; `make install` no longer needs Node.js
