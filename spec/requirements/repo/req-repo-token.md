---
type: Requirement
title: "The Forgejo token stays out of sight"
description: "The token goes to curl on stdin, never in a command's arguments."
tags: [repo]
status: draft
x-spec-id: REQ-REPO-TOKEN
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-6
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L6-L13"
    title: "mods/gh-status/forges.js, lines 6 to 13"
---
The panel shall pass the Forgejo token to curl on its standard input, never in a command's arguments.[^forges-js-6] Part of [Finding the repo](../../prd/repo.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: No command the panel starts has the token in its arguments.

[^forges-js-6]: mods/gh-status/forges.js, lines 6 to 13
