---
type: Requirement
title: "Forgejo checks without waiting"
description: "Check statuses are asked for as soon as the pull requests are known."
tags: [sections]
status: draft
x-spec-id: REQ-SECTIONS-STATUS-EARLY
x-spec-priority: could
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-144
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L144-L145"
    title: "mods/gh-status/forges.js, lines 144 to 145"
---
When a Forgejo repo is loaded, the panel shall ask for check statuses as soon as its pull requests arrive.[^forges-js-144] Part of [What the panel lists](../../prd/sections.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: The first status is asked for before the repo's own details have answered.

[^forges-js-144]: mods/gh-status/forges.js, lines 144 to 145
