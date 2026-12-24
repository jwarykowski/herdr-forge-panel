---
type: PRD
title: "Details and actions"
description: "A row opens its checks and what can be done with it, from copying a link to starting an AI tool on a failure."
tags: [actions]
status: draft
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-186
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L186-L201"
    title: "mods/gh-status/forges.js, lines 186 to 201"
  - id: forges-js-205
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L205-L207"
    title: "mods/gh-status/forges.js, lines 205 to 207"
  - id: util-js-76
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L76-L80"
    title: "mods/gh-status/util.js, lines 76 to 80"
  - id: actions-js-29
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/actions.js#L29-L49"
    title: "mods/gh-status/actions.js, lines 29 to 49"
---
A row opens its checks and what can be done with it, from copying a link to starting an AI tool on a failure.[^forges-js-186][^forges-js-205][^util-js-76][^actions-js-29]

# problem

Not in the code: see [What the panel is for](../questions/intent.md).

# goals

Not in the code: see [What the panel is for](../questions/intent.md).

# scope

In scope, as built: the dialog's checks, the failed log, quick actions, AI prompts and the markdown copy.

# requirements

* [REQ-ACTIONS-CHECKS](../requirements/actions/req-actions-checks.md) - must
* [REQ-ACTIONS-LOG](../requirements/actions/req-actions-log.md) - should
* [REQ-ACTIONS-MENU](../requirements/actions/req-actions-menu.md) - must
* [REQ-ACTIONS-RERUN](../requirements/actions/req-actions-rerun.md) - must
* [REQ-ACTIONS-AI](../requirements/actions/req-actions-ai.md) - should
* [REQ-ACTIONS-COPY](../requirements/actions/req-actions-copy.md) - should

# open questions

* [What the panel is for](../questions/intent.md)
* [Which requirements are must, should or could](../questions/priorities.md)

[^forges-js-186]: mods/gh-status/forges.js, lines 186 to 201
[^forges-js-205]: mods/gh-status/forges.js, lines 205 to 207
[^util-js-76]: mods/gh-status/util.js, lines 76 to 80
[^actions-js-29]: mods/gh-status/actions.js, lines 29 to 49
