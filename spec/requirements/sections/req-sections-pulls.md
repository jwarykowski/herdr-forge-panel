---
type: Requirement
title: "Pull requests by what they need from you"
description: "Yours, those waiting on your review, drafts, then other open ones."
tags: [sections]
status: draft
x-spec-id: REQ-SECTIONS-PULLS
x-spec-priority: must
x-spec-kind: functional
x-spec-origin: inferred
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: forges-js-56
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L56-L72"
    title: "mods/gh-status/forges.js, lines 56 to 72"
  - id: forges-js-129
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/mods/gh-status/forges.js#L129-L137"
    title: "mods/gh-status/forges.js, lines 129 to 137"
---
The panel shall list open pull requests under My pull requests, Review requested, Drafts and Other open.[^forges-js-56][^forges-js-129] Part of [What the panel lists](../../prd/sections.md), for the [developer](../../personas/developer.md).

# acceptance criteria

- AC1: A pull request of yours is under My pull requests; one awaiting your review under Review requested; a draft of anyone's under Drafts.
- AC2: Other open holds at most 15.
- AC3: On GitHub, yours and those awaiting your review show even with 40 newer pull requests.
- AC4: On Forgejo, pull requests are read 40 at a time, so ones older than the newest 40 show.
- AC5: A section with nothing in it is left out.
- AC6: On Forgejo, at most 200 are read.

[^forges-js-56]: mods/gh-status/forges.js, lines 56 to 72
[^forges-js-129]: mods/gh-status/forges.js, lines 129 to 137
