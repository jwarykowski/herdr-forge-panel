---
type: Requirement
title: "The latest runs"
description: "The newest run of each workflow, on your branches and the default branch."
tags: [sections]
status: draft
x-spec-id: REQ-SECTIONS-RUNS
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: util-js-43
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L43-L43"
    title: "mods/gh-status/util.js, lines 43 to 43"
  - id: forges-js-41
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L41-L49"
    title: "mods/gh-status/forges.js, lines 41 to 49"
---
The panel shall list the newest Actions run per workflow and branch, for the branches of your pull requests and for the default branch.[^util-js-43][^forges-js-41] Part of [What the panel lists](../../prd/sections.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: Of two runs of one workflow on one branch, only the newest shows; two workflows whose jobs share names each show theirs.
- AC2: On Forgejo, a run's jobs make one row, with the worst job's status.
- AC3: A GitHub run is pending until it completes, then pass, fail (timed out included), or none when skipped.
- AC4: On Forgejo, a pull request's run shows under that pull request's branch.

[^util-js-43]: mods/gh-status/util.js, lines 43 to 43
[^forges-js-41]: mods/gh-status/forges.js, lines 41 to 49
