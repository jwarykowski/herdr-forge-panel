---
type: BDD Feature
title: "What is new"
description: "Rows that changed since you last looked are marked, and repos you opt in are checked in the background."
tags: [notify]
status: draft
x-spec-origin: adopted
x-spec-covers: [REQ-NOTIFY-UNSEEN, REQ-NOTIFY-ALERTS]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: test-sc-notify-snapshot
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/changes.test.js#L8-L10"
    title: "test/changes.test.js: \"snapshot keeps each row's status by key\""
  - id: test-sc-notify-unseen
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/changes.test.js#L12-L17"
    title: "test/changes.test.js: \"unseen: new rows and rows whose status moved; nothing on a first look\""
  - id: test-sc-notify-alerts
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/changes.test.js#L19-L31"
    title: "test/changes.test.js: \"alerts: your checks finishing and your runs failing, nobody else's\""
x-spec-pins:
  SC-NOTIFY-ALERTS:
    REQ-NOTIFY-ALERTS/AC1: "d5f2ab1a"
    REQ-NOTIFY-ALERTS/AC2: "e21f7fbe"
    REQ-NOTIFY-ALERTS/AC3: "37eae4c7"
  SC-NOTIFY-SNAPSHOT:
    REQ-NOTIFY-UNSEEN/AC2: "6bb15f64"
  SC-NOTIFY-UNSEEN:
    REQ-NOTIFY-UNSEEN/AC1: "73436cae"
    REQ-NOTIFY-UNSEEN/AC2: "6bb15f64"
---
Covers [New and changed rows are marked](../../requirements/notify/req-notify-unseen.md), [Notifications for your own work](../../requirements/notify/req-notify-alerts.md). Adopted from the tests that already prove it: each scenario says what its test asserts.[^test-sc-notify-snapshot][^test-sc-notify-unseen][^test-sc-notify-alerts]

```gherkin
Feature: What is new

  @SC-NOTIFY-SNAPSHOT @REQ-NOTIFY-UNSEEN/AC2 @partial
  Scenario: What is remembered
    Checks only what is kept.
    Given a passing pull request and a failed run
    When the look is kept
    Then it has the status of each

  @SC-NOTIFY-UNSEEN @REQ-NOTIFY-UNSEEN/AC1 @REQ-NOTIFY-UNSEEN/AC2
  Scenario: Marks
    Given a last look, a row that moved, two that are new and two unchanged
    When the repo is shown again
    Then the moved and the new are marked, and nothing on a first look

  @SC-NOTIFY-ALERTS @REQ-NOTIFY-ALERTS/AC1 @REQ-NOTIFY-ALERTS/AC2 @REQ-NOTIFY-ALERTS/AC3
  Scenario: Notifications
    Given my pull requests moved to pass and fail, my runs failed, and others' did too
    When the repo is checked
    Then I hear of mine that moved and of each newly failed run, and of nobody else's
    And the first check says nothing
```

[^test-sc-notify-snapshot]: test/changes.test.js: "snapshot keeps each row's status by key"
[^test-sc-notify-unseen]: test/changes.test.js: "unseen: new rows and rows whose status moved; nothing on a first look"
[^test-sc-notify-alerts]: test/changes.test.js: "alerts: your checks finishing and your runs failing, nobody else's"
