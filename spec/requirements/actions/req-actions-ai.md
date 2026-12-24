---
type: Requirement
title: "Asking an AI tool"
description: "The chosen tool starts in the repo with a message that can be edited."
tags: [actions]
status: draft
x-spec-id: REQ-ACTIONS-AI
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: actions-js-27
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/actions.js#L27-L27"
    title: "mods/gh-status/actions.js, lines 27 to 27"
---
When someone asks, reviews or fixes with AI, the panel shall start the chosen tool in a new tab in the repo, with the message they sent.[^actions-js-27] Part of [Details and actions](../../prd/actions.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: The fix message names the pull request and lists each failing check with its link.
- AC2: Ask works before the checks have loaded.

[^actions-js-27]: mods/gh-status/actions.js, lines 27 to 27
