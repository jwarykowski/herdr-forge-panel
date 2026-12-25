---
type: Requirement
title: "Filtering rows"
description: "Typing narrows rows by title, branch or author."
tags: [view]
status: draft
x-spec-id: REQ-VIEW-FILTER
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: rows-js-21
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L21-L21"
    title: "mods/gh-status/rows.js, lines 21 to 21"
  - id: util-js-84
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L84-L90"
    title: "mods/gh-status/util.js, lines 84 to 90"
---
When someone types a filter, the panel shall show only rows whose title, branch or author holds it, in any case, and all of them.[^rows-js-21][^util-js-84] Part of [Using the panel](../../prd/view.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: A row matches by its title, its branch or its author, in any case: LOGIN and fix login both find #1 Fix login. Every match shows, past 5, with no show more.
- AC2: A blank filter filters nothing.
- AC3: Backspace takes a character off, Enter keeps the filter, Esc clears it, and ctrl chords are left alone.

[^rows-js-21]: mods/gh-status/rows.js, lines 21 to 21
[^util-js-84]: mods/gh-status/util.js, lines 84 to 90
