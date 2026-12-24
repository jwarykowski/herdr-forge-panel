---
type: Requirement
title: "New and changed rows are marked"
description: "A dot marks what changed since the panel last showed the repo."
tags: [notify]
status: draft
x-spec-id: REQ-NOTIFY-UNSEEN
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: changes-js-9
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/changes.js#L9-L11"
    title: "mods/gh-status/changes.js, lines 9 to 11"
---
When a repo is shown again, the panel shall mark rows that are new or whose status changed since it was last shown.[^changes-js-9] Part of [What is new](../../prd/notify.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: A first look marks nothing.
- AC2: A new row and one whose status moved are marked; an unchanged one isn't.

[^changes-js-9]: mods/gh-status/changes.js, lines 9 to 11
