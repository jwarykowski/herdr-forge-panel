---
type: Open Question
title: "How is the view proved"
description: "main.js draws the panel and runs its timers, and no test loads it."
x-spec-state: open
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
---
The view imports herdr-app's runtime, so no test covers how rows are drawn, the dialog, the 5 minute check, or the message for a terminal on another machine. Is checking those by hand enough, and should they be a manual suite? Raised by [Using the panel](../prd/view.md), [What is new](../prd/notify.md).
