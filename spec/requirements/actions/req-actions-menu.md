---
type: Requirement
title: "What can be done with a row"
description: "Each kind, status and forge has its own actions."
tags: [actions]
status: draft
x-spec-id: REQ-ACTIONS-MENU
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: actions-js-29
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/actions.js#L29-L49"
    title: "mods/gh-status/actions.js, lines 29 to 49"
---
The panel shall offer each row only the actions its kind, status and forge allow.[^actions-js-29] Part of [Details and actions](../../prd/actions.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: Every row can be opened, copied and asked about; fix is for failing ones, and re-run, watch and the log for GitHub runs.
- AC2: No two actions of a row share a key or a name.
- AC3: Only open and copy give the keyboard back to the panel.

[^actions-js-29]: mods/gh-status/actions.js, lines 29 to 49
