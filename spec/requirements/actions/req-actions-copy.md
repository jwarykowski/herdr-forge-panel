---
type: Requirement
title: "Copy as markdown"
description: "A row as a link with its status, safe to paste."
tags: [actions]
status: draft
x-spec-id: REQ-ACTIONS-COPY
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: util-js-64
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L64-L64"
    title: "mods/gh-status/util.js, lines 64 to 64"
---
When a row is copied, the panel shall put it on the clipboard as a markdown link followed by its status.[^util-js-64] Part of [Details and actions](../../prd/actions.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: It reads "[#12 x](url) — failing".
- AC2: Square brackets in a title are escaped, so a title can't add a link of its own.

[^util-js-64]: mods/gh-status/util.js, lines 64 to 64
