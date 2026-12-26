---
type: Requirement
title: "One failure leaves the rest"
description: "A section that can't load doesn't blank the others."
tags: [sections]
status: draft
x-spec-id: REQ-SECTIONS-PARTS
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-96
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L96-L97"
    title: "mods/gh-status/forges.js, lines 96 to 97"
---
If Actions, your pull requests or the review requests can't be read, then the panel shall show the rest and say what failed.[^forges-js-96] Part of [What the panel lists](../../prd/sections.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: When Actions, your pull requests or your review requests fail to load, the rest shows and the panel says which and why, like "Actions: code.example.org answered 500".
- AC2: A Forgejo repo with Actions off (404) shows its pull requests and no failure.

[^forges-js-96]: mods/gh-status/forges.js, lines 96 to 97
