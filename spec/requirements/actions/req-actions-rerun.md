---
type: Requirement
title: "Re-running asks first"
description: "The only write there is waits for a yes."
tags: [actions]
status: draft
x-spec-id: REQ-ACTIONS-RERUN
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: actions-js-24
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/actions.js#L24-L26"
    title: "mods/gh-status/actions.js, lines 24 to 26"
---
When someone re-runs a failed run, the panel shall ask first, then re-run its failed jobs in a new tab.[^actions-js-24] Part of [Details and actions](../../prd/actions.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: Re-run opens a confirmation whose command is gh run rerun with --failed, in the repo, and starts nothing by itself.

[^actions-js-24]: mods/gh-status/actions.js, lines 24 to 26
