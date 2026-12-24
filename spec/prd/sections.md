---
type: PRD
title: "What the panel lists"
description: "Pull requests grouped by what they need from you, and the latest Actions runs on your branches and the default one."
tags: [sections]
status: draft
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-56
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L56-L72"
    title: "mods/gh-status/forges.js, lines 56 to 72"
  - id: forges-js-129
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L129-L137"
    title: "mods/gh-status/forges.js, lines 129 to 137"
  - id: util-js-43
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L43-L43"
    title: "mods/gh-status/util.js, lines 43 to 43"
  - id: forges-js-41
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L41-L49"
    title: "mods/gh-status/forges.js, lines 41 to 49"
---
Pull requests grouped by what they need from you, and the latest Actions runs on your branches and the default one.[^forges-js-56][^forges-js-129][^util-js-43][^forges-js-41]

# problem

Not in the code: see [What the panel is for](../questions/intent.md).

# goals

Not in the code: see [What the panel is for](../questions/intent.md).

# scope

In scope, as built: pull request and run sections, what each row says, failures of one section, and what is read once.

# requirements

* [REQ-SECTIONS-PULLS](../requirements/sections/req-sections-pulls.md) - must
* [REQ-SECTIONS-RUNS](../requirements/sections/req-sections-runs.md) - must
* [REQ-SECTIONS-ROW](../requirements/sections/req-sections-row.md) - should
* [REQ-SECTIONS-PARTS](../requirements/sections/req-sections-parts.md) - must
* [REQ-SECTIONS-ONCE](../requirements/sections/req-sections-once.md) - could
* [REQ-SECTIONS-STATUS-EARLY](../requirements/sections/req-sections-status-early.md) - could

# open questions

* [What the panel is for](../questions/intent.md)
* [Which requirements are must, should or could](../questions/priorities.md)

[^forges-js-56]: mods/gh-status/forges.js, lines 56 to 72
[^forges-js-129]: mods/gh-status/forges.js, lines 129 to 137
[^util-js-43]: mods/gh-status/util.js, lines 43 to 43
[^forges-js-41]: mods/gh-status/forges.js, lines 41 to 49
