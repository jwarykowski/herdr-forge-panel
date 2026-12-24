---
type: Requirement
title: "Sorting pull requests"
description: "By attention, last update or number; runs stay newest first."
tags: [view]
status: draft
x-spec-id: REQ-VIEW-SORT
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: rows-js-8
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L8-L12"
    title: "mods/gh-status/rows.js, lines 8 to 12"
---
The panel shall sort pull requests by attention, last update or number, and leave runs newest first.[^rows-js-8] Part of [Using the panel](../../prd/view.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: Attention puts failing first, then pending, then passing.
- AC2: The sort goes attention, updated, number, and round again.

[^rows-js-8]: mods/gh-status/rows.js, lines 8 to 12
