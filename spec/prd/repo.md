---
type: PRD
title: "Finding the repo"
description: "The panel works out which forge a repo is on from its origin remote, and says what is missing when it can't."
tags: [repo]
status: draft
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: util-js-35
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L35-L39"
    title: "mods/gh-status/util.js, lines 35 to 39"
  - id: forges-js-163
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L163-L182"
    title: "mods/gh-status/forges.js, lines 163 to 182"
  - id: forges-js-175
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L175-L179"
    title: "mods/gh-status/forges.js, lines 175 to 179"
  - id: forges-js-6
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L6-L13"
    title: "mods/gh-status/forges.js, lines 6 to 13"
---
The panel works out which forge a repo is on from its origin remote, and says what is missing when it can't.[^util-js-35][^forges-js-163][^forges-js-175][^forges-js-6]

# problem

Not in the code: see [What the panel is for](../questions/intent.md).

# goals

Not in the code: see [What the panel is for](../questions/intent.md).

# scope

In scope, as built: the origin remote, GitHub through gh, Forgejo through its API with the token fj keeps, and what is said when something is missing.

# requirements

* [REQ-REPO-REMOTE](../requirements/repo/req-repo-remote.md) - must
* [REQ-REPO-SIGN-IN](../requirements/repo/req-repo-sign-in.md) - should
* [REQ-REPO-TOKEN](../requirements/repo/req-repo-token.md) - must
* [REQ-REPO-MISSING](../requirements/repo/req-repo-missing.md) - should

# open questions

* [What the panel is for](../questions/intent.md)
* [Which requirements are must, should or could](../questions/priorities.md)
* [Which repo does a fork show](../questions/fork.md)

[^util-js-35]: mods/gh-status/util.js, lines 35 to 39
[^forges-js-163]: mods/gh-status/forges.js, lines 163 to 182
[^forges-js-175]: mods/gh-status/forges.js, lines 175 to 179
[^forges-js-6]: mods/gh-status/forges.js, lines 6 to 13
