---
type: Requirement
title: "Notifications for your own work"
description: "Your checks finishing and your runs failing, once each."
tags: [notify]
status: draft
x-spec-id: REQ-NOTIFY-ALERTS
x-spec-priority: should
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: changes-js-16
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/changes.js#L16-L26"
    title: "mods/gh-status/changes.js, lines 16 to 26"
---
Where notifications are on for a repo, the panel shall notify when the checks of one of your pull requests land on pass or fail, or a run on one of your branches fails.[^changes-js-16] Part of [What is new](../../prd/notify.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: The first check of a repo notifies of nothing.
- AC2: Other people's rows, and ones that were already failing, notify of nothing.
- AC3: One of your pull requests moving to pass or fail notifies, and so does a run on one of your branches that newly fails.

[^changes-js-16]: mods/gh-status/changes.js, lines 16 to 26
