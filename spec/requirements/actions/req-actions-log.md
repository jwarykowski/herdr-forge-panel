---
type: Requirement
title: "The end of a failed log"
description: "The last 30 lines of a failed GitHub run's failed steps."
tags: [actions]
status: draft
x-spec-id: REQ-ACTIONS-LOG
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-205
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L205-L207"
    title: "mods/gh-status/forges.js, lines 205 to 207"
  - id: util-js-76
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L76-L80"
    title: "mods/gh-status/util.js, lines 76 to 80"
---
Where a GitHub run has failed, the panel shall show the last 30 lines of its failed steps' log.[^forges-js-205][^util-js-76] Part of [Details and actions](../../prd/actions.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: The log ends at its last ##[error] line, without gh's columns, times or colours.
- AC2: A run that passed, or one on Forgejo, has no log.

[^forges-js-205]: mods/gh-status/forges.js, lines 205 to 207
[^util-js-76]: mods/gh-status/util.js, lines 76 to 80
