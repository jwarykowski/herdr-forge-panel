---
type: Requirement
title: "What a row says"
description: "Age, size, reviews, checks and whether it can merge."
tags: [sections]
status: draft
x-spec-id: REQ-SECTIONS-ROW
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: util-js-55
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/util.js#L55-L58"
    title: "mods/gh-status/util.js, lines 55 to 58"
  - id: forges-js-31
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L31-L33"
    title: "mods/gh-status/forges.js, lines 31 to 33"
---
The panel shall show each pull request's size, reviews, checks and merge state on its row.[^util-js-55][^forges-js-31] Part of [What the panel lists](../../prd/sections.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: A row reads like "+240 −12 · 2 approvals · checks pass · mergeable", leaving out what isn't known.
- AC2: Failing checks come before pending, and pending before passing: the row says "1 failing", else "checks running", else "checks pass", and nothing when there are none.
- AC3: Merge state is conflicts, needs rebase, blocked or mergeable, and nothing while GitHub is working it out.
- AC4: Ages read 30s, 1h or 3d, and a load under a minute ago "just now".

[^util-js-55]: mods/gh-status/util.js, lines 55 to 58
[^forges-js-31]: mods/gh-status/forges.js, lines 31 to 33
