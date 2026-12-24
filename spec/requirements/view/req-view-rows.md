---
type: Requirement
title: "Rows in parts"
description: "Pull requests, then Actions, each with its sections and counts."
tags: [view]
status: draft
x-spec-id: REQ-VIEW-ROWS
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: rows-js-19
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L19-L37"
    title: "mods/gh-status/rows.js, lines 19 to 37"
---
The panel shall show pull requests, then Actions, each section with its count and at most 5 rows until more are asked for.[^rows-js-19] Part of [Using the panel](../../prd/view.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: Each part shows the number of rows in it, and each section its own.
- AC2: A section over 5 rows ends with show more, naming how many are hidden; once expanded, all show.

[^rows-js-19]: mods/gh-status/rows.js, lines 19 to 37
