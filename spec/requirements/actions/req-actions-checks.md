---
type: Requirement
title: "A row's checks"
description: "Each check with its status, failing first."
tags: [actions]
status: draft
x-spec-id: REQ-ACTIONS-CHECKS
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-186
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L186-L201"
    title: "mods/gh-status/forges.js, lines 186 to 201"
---
When a row is opened, the panel shall list its checks or jobs with their status, failing first.[^forges-js-186] Part of [Details and actions](../../prd/actions.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: A GitHub pull request's checks show even though gh exits non-zero while one fails.
- AC2: A GitHub run's failed job names its failed steps.
- AC3: A Forgejo run shows the jobs it was loaded with, with no more requests.

[^forges-js-186]: mods/gh-status/forges.js, lines 186 to 201
