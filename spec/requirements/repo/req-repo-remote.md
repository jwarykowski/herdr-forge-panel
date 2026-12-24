---
type: Requirement
title: "The forge comes from origin"
description: "The repo's origin remote says which host and repo to read."
tags: [repo]
status: draft
x-spec-id: REQ-REPO-REMOTE
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: util-js-35
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L35-L39"
    title: "mods/gh-status/util.js, lines 35 to 39"
  - id: forges-js-163
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L163-L182"
    title: "mods/gh-status/forges.js, lines 163 to 182"
---
When a repo is loaded, the panel shall read its forge and path from the origin remote.[^util-js-35][^forges-js-163] Part of [Finding the repo](../../prd/repo.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: ssh, scp-style and https remotes give their host and path; .git and a trailing slash are dropped.
- AC2: ssh.github.com is read as github.com.
- AC3: An https port other than 443 is kept as part of the host; an ssh port is dropped.
- AC4: A repo with no origin remote gives "No origin remote".
- AC5: A host that isn't github.com and isn't signed in with fj gives "No GitHub or Forgejo remote".

[^util-js-35]: mods/gh-status/util.js, lines 35 to 39
[^forges-js-163]: mods/gh-status/forges.js, lines 163 to 182
