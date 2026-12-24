---
type: Requirement
title: "Names are read once"
description: "The login and the repo's details are read once while the app runs."
tags: [sections]
status: draft
x-spec-id: REQ-SECTIONS-ONCE
x-spec-priority: could
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-92
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L92-L94"
    title: "mods/gh-status/forges.js, lines 92 to 94"
---
The panel shall read the login and a GitHub repo's details once while the app runs, and pull requests and runs on every load.[^forges-js-92] Part of [What the panel lists](../../prd/sections.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: A read that failed is tried again on the next load.
- AC2: Two good loads read the login once and pull requests twice.

[^forges-js-92]: mods/gh-status/forges.js, lines 92 to 94
