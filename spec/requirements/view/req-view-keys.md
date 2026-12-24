---
type: Requirement
title: "Keys"
description: "One key per action, shifted keys by the character they type."
tags: [view]
status: draft
x-spec-id: REQ-VIEW-KEYS
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: util-js-46
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L46-L51"
    title: "mods/gh-status/util.js, lines 46 to 51"
---
When a key is pressed, the panel shall do its action, leaving ctrl and cmd chords to keys.json.[^util-js-46] Part of [Using the panel](../../prd/view.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: o and O are different actions, and space works by its name.
- AC2: Esc closes what is open, else does nothing.

[^util-js-46]: mods/gh-status/util.js, lines 46 to 51
