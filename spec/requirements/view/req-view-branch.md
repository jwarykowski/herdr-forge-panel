---
type: Requirement
title: "The branch you are on first"
description: "Rows for the terminal's branch float to the top of their section."
tags: [view]
status: draft
x-spec-id: REQ-VIEW-BRANCH
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: rows-js-30
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L30-L30"
    title: "mods/gh-status/rows.js, lines 30 to 30"
---
While the focused terminal is on a branch, the panel shall put that branch's rows first in their section and mark them.[^rows-js-30] Part of [Using the panel](../../prd/view.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: With branch fix/login, its pull request is first in its section and marked; no other is.

[^rows-js-30]: mods/gh-status/rows.js, lines 30 to 30
