---
type: Requirement
title: "Signing in counts straight away"
description: "A Forgejo host signed in after the panel opened works on the next load."
tags: [repo]
status: draft
x-spec-id: REQ-REPO-SIGN-IN
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-175
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L175-L179"
    title: "mods/gh-status/forges.js, lines 175 to 179"
---
When a repo's host isn't among those signed in, the panel shall read fj's sign-ins again.[^forges-js-175] Part of [Finding the repo](../../prd/repo.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: A host signed in between two loads loads on the second.
- AC2: Once the host is there, its sign-in isn't read again.

[^forges-js-175]: mods/gh-status/forges.js, lines 175 to 179
