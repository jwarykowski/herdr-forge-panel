---
type: Requirement
title: "Each repo loads once"
description: "A repo's last load shows at once, and the newest answer wins."
tags: [view]
status: draft
x-spec-id: REQ-VIEW-LOADS
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: loader-js-4
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/loader.js#L4-L59"
    title: "mods/gh-status/loader.js, lines 4 to 59"
---
The panel shall keep each repo's last load, show it when the repo comes back into focus, and let only the newest load change it.[^loader-js-4] Part of [Using the panel](../../prd/view.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: A folder already loading isn't loaded again, unless forced.
- AC2: Whichever load of a repo started last stays: an older one that answers or fails later changes nothing, from any folder of the repo or in the background.
- AC3: A load forced twice in a row makes one request.
- AC4: A cached repo shows at once while its new load is on the way.
- AC5: A failed load shows its error only in its own folder.
- AC6: A background load updates the view only on its repo, and is dropped while that repo is loading.

[^loader-js-4]: mods/gh-status/loader.js, lines 4 to 59
