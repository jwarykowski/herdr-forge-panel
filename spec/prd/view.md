---
type: PRD
title: "Using the panel"
description: "Rows are sorted, filtered, cut short and moved through with the keyboard, and each repo's last load is kept."
tags: [view]
status: draft
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: rows-js-19
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L19-L37"
    title: "mods/gh-status/rows.js, lines 19 to 37"
  - id: rows-js-8
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L8-L12"
    title: "mods/gh-status/rows.js, lines 8 to 12"
  - id: rows-js-30
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L30-L30"
    title: "mods/gh-status/rows.js, lines 30 to 30"
  - id: rows-js-21
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/rows.js#L21-L21"
    title: "mods/gh-status/rows.js, lines 21 to 21"
---
Rows are sorted, filtered, cut short and moved through with the keyboard, and each repo's last load is kept.[^rows-js-19][^rows-js-8][^rows-js-30][^rows-js-21]

# problem

Not in the code: see [What the panel is for](../questions/intent.md).

# goals

Not in the code: see [What the panel is for](../questions/intent.md).

# scope

In scope, as built: row order, the filter, show more, keys, and which load is shown. How it is drawn has no tests.

# requirements

* [REQ-VIEW-ROWS](../requirements/view/req-view-rows.md) - must
* [REQ-VIEW-SORT](../requirements/view/req-view-sort.md) - should
* [REQ-VIEW-BRANCH](../requirements/view/req-view-branch.md) - should
* [REQ-VIEW-FILTER](../requirements/view/req-view-filter.md) - should
* [REQ-VIEW-KEYS](../requirements/view/req-view-keys.md) - should
* [REQ-VIEW-LOADS](../requirements/view/req-view-loads.md) - must

# open questions

* [What the panel is for](../questions/intent.md)
* [Which requirements are must, should or could](../questions/priorities.md)
* [How is the view proved](../questions/view-untested.md)

[^rows-js-19]: mods/gh-status/rows.js, lines 19 to 37
[^rows-js-8]: mods/gh-status/rows.js, lines 8 to 12
[^rows-js-30]: mods/gh-status/rows.js, lines 30 to 30
[^rows-js-21]: mods/gh-status/rows.js, lines 21 to 21
