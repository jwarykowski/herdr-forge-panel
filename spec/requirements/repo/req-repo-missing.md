---
type: Requirement
title: "What is missing is named"
description: "A missing program or a refused request is said in plain words."
tags: [repo]
status: draft
x-spec-id: REQ-REPO-MISSING
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-20
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L20-L23"
    title: "mods/gh-status/forges.js, lines 20 to 23"
  - id: rows-js-40
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L40-L49"
    title: "mods/gh-status/rows.js, lines 40 to 49"
---
If a program is missing or a server refuses, then the panel shall name what went wrong.[^forges-js-20][^rows-js-40] Part of [Finding the repo](../../prd/repo.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: With jq missing, it says "jq isn't installed".
- AC2: When gh can't be started, it says "Couldn't run gh:" and why.
- AC3: A 401 from a Forgejo host says the token was refused, and to run fj auth login; an unreachable host says "Can't reach" and the host.
- AC4: An empty panel says what to do next, for each reason it is empty.

[^forges-js-20]: mods/gh-status/forges.js, lines 20 to 23
[^rows-js-40]: mods/gh-status/rows.js, lines 40 to 49
