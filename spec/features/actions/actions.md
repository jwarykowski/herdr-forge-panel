---
type: BDD Feature
title: "Details and actions"
description: "A row opens its checks and what can be done with it, from copying a link to starting an AI tool on a failure."
tags: [actions]
status: draft
x-spec-origin: adopted
x-spec-covers: [REQ-ACTIONS-CHECKS, REQ-ACTIONS-LOG, REQ-ACTIONS-MENU, REQ-ACTIONS-RERUN, REQ-ACTIONS-AI, REQ-ACTIONS-COPY]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: test-sc-actions-checks-pr
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L260-L270"
    title: "test/forges.test.js: \"checks: GitHub pull request reads stdout even when gh exits non-zero\""
  - id: test-sc-actions-checks-run
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L272-L279"
    title: "test/forges.test.js: \"checks: GitHub run lists jobs with their failed steps\""
  - id: test-sc-actions-checks-forgejo
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L281-L285"
    title: "test/forges.test.js: \"checks: Forgejo run uses the jobs it already has\""
  - id: test-sc-actions-log
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L329-L341"
    title: "test/forges.test.js: \"log: the tail of a failed GitHub run, nothing elsewhere\""
  - id: test-sc-actions-log-tidy
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L91-L100"
    title: "test/util.test.js: \"logTail drops gh's columns, colours and trailing blanks\""
  - id: test-sc-actions-menu
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/actions.test.js#L13-L20"
    title: "test/actions.test.js: \"each kind, status and forge gets its own actions\""
  - id: test-sc-actions-menu-keys
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/actions.test.js#L22-L27"
    title: "test/actions.test.js: \"keys are unique\""
  - id: test-sc-actions-menu-names
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/actions.test.js#L75-L83"
    title: "test/actions.test.js: \"each action has a unique name; only open and copy hand the keyboard back\""
  - id: test-sc-actions-rerun
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/actions.test.js#L29-L47"
    title: "test/actions.test.js: \"terminal and rerun actions run the right commands in the repo\""
  - id: test-sc-actions-fix
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/actions.test.js#L49-L57"
    title: "test/actions.test.js: \"the fix prompt lists failing checks, and the chosen AI tool gets it\""
  - id: test-sc-actions-ask
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/actions.test.js#L59-L62"
    title: "test/actions.test.js: \"ask works with no checks loaded yet\""
  - id: test-sc-actions-failing
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/actions.test.js#L64-L67"
    title: "test/actions.test.js: \"failingList skips passing checks\""
  - id: test-sc-actions-copy
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/actions.test.js#L69-L73"
    title: "test/actions.test.js: \"copy puts the row on the clipboard as markdown\""
  - id: test-sc-actions-format
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L78-L89"
    title: "test/util.test.js: \"size, markdown, seconds and exact times\""
x-spec-pins:
  SC-ACTIONS-ASK:
    REQ-ACTIONS-AI/AC2: "1dd633a2"
  SC-ACTIONS-CHECKS-FORGEJO:
    REQ-ACTIONS-CHECKS/AC3: "6ffc867d"
  SC-ACTIONS-CHECKS-PR:
    REQ-ACTIONS-CHECKS/AC1: "d8eea392"
  SC-ACTIONS-CHECKS-RUN:
    REQ-ACTIONS-CHECKS/AC2: "26d78a50"
  SC-ACTIONS-COPY:
    REQ-ACTIONS-COPY/AC1: "7f79625b"
  SC-ACTIONS-FAILING:
    REQ-ACTIONS-AI/AC1: "407db714"
  SC-ACTIONS-FIX:
    REQ-ACTIONS-AI/AC1: "407db714"
  SC-ACTIONS-FORMAT:
    REQ-ACTIONS-COPY/AC1: "7f79625b"
    REQ-ACTIONS-COPY/AC2: "6681e970"
  SC-ACTIONS-LOG:
    REQ-ACTIONS-LOG/AC2: "dfbcae6c"
  SC-ACTIONS-LOG-TIDY:
    REQ-ACTIONS-LOG/AC1: "85c6e355"
  SC-ACTIONS-MENU:
    REQ-ACTIONS-MENU/AC1: "8028465e"
  SC-ACTIONS-MENU-KEYS:
    REQ-ACTIONS-MENU/AC2: "75ca8393"
  SC-ACTIONS-MENU-NAMES:
    REQ-ACTIONS-MENU/AC2: "75ca8393"
    REQ-ACTIONS-MENU/AC3: "39a9a9c4"
  SC-ACTIONS-RERUN:
    REQ-ACTIONS-RERUN/AC1: "b2b53af8"
---
Covers [A row's checks](../../requirements/actions/req-actions-checks.md), [The end of a failed log](../../requirements/actions/req-actions-log.md), [What can be done with a row](../../requirements/actions/req-actions-menu.md), [Re-running asks first](../../requirements/actions/req-actions-rerun.md), [Asking an AI tool](../../requirements/actions/req-actions-ai.md), [Copy as markdown](../../requirements/actions/req-actions-copy.md). Adopted from the tests that already prove it: each scenario says what its test asserts.[^test-sc-actions-checks-pr][^test-sc-actions-checks-run][^test-sc-actions-checks-forgejo][^test-sc-actions-log][^test-sc-actions-log-tidy][^test-sc-actions-menu][^test-sc-actions-menu-keys][^test-sc-actions-menu-names][^test-sc-actions-rerun][^test-sc-actions-fix][^test-sc-actions-ask][^test-sc-actions-failing][^test-sc-actions-copy][^test-sc-actions-format]

```gherkin
Feature: Details and actions

  @SC-ACTIONS-CHECKS-PR @REQ-ACTIONS-CHECKS/AC1
  Scenario: A pull request's checks
    Given gh exits with 8 as one of two checks failed
    When the checks are read
    Then both show, the failed one first

  @SC-ACTIONS-CHECKS-RUN @REQ-ACTIONS-CHECKS/AC2
  Scenario: A run's jobs
    Given a run with a passed job, and one that failed at Test
    When its jobs are read
    Then the failed one is first and says Test

  @SC-ACTIONS-CHECKS-FORGEJO @REQ-ACTIONS-CHECKS/AC3
  Scenario: A Forgejo run
    Given a Forgejo run with a passed and a failed job
    When its jobs are read
    Then the failed one is first, and nothing was asked for
    And a Forgejo pull request's checks come from its commit's status

  @SC-ACTIONS-LOG @REQ-ACTIONS-LOG/AC2
  Scenario: The last 30 lines
    Given a failed GitHub run with 40 log lines
    When its log is read
    Then the last 30 show
    And a passed run, a pending one and a Forgejo one have none

  @SC-ACTIONS-LOG-TIDY @REQ-ACTIONS-LOG/AC1
  Scenario: A tidy log
    Given a log with gh's columns, times and colours, and a clean-up after the error
    When it is tidied
    Then only the messages are left, ending at the last ##[error]

  @SC-ACTIONS-MENU @REQ-ACTIONS-MENU/AC1
  Scenario: Actions for each row
    Given failing, passing and running rows on GitHub and Forgejo
    When their actions are listed
    Then each has its own, with no re-run or log on Forgejo

  @SC-ACTIONS-MENU-KEYS @REQ-ACTIONS-MENU/AC2 @partial
  Scenario: No key twice
    Checks the keys; SC-ACTIONS-MENU-NAMES checks the names.
    Given rows of each kind on each forge
    When their keys are listed
    Then none is there twice

  @SC-ACTIONS-MENU-NAMES @REQ-ACTIONS-MENU/AC2 @REQ-ACTIONS-MENU/AC3
  Scenario: Names, and the keyboard
    Given rows of each kind on each forge
    When their actions are listed
    Then every name is there once
    And only open and copy give the keyboard back

  @SC-ACTIONS-RERUN @REQ-ACTIONS-RERUN/AC1
  Scenario: Re-run and the log
    Given a failed GitHub run
    When its log, re-run and open are picked
    Then the log opens in a new tab in the repo, and the link in the browser
    And re-run opens a confirmation that would run gh run rerun 99 --failed, and starts nothing itself

  @SC-ACTIONS-FIX @REQ-ACTIONS-AI/AC1
  Scenario: Fix with AI
    Given a pull request with a failing and a passing check
    When fix is picked with Gemini, then review
    Then the message names the pull request and the failing check with its link
    And Gemini starts in a new tab in the repo with the message as sent, each time

  @SC-ACTIONS-ASK @REQ-ACTIONS-AI/AC2
  Scenario: Ask before the checks load
    Given a Forgejo run whose checks have not loaded
    When ask is picked
    Then the message names the run and its link

  @SC-ACTIONS-FAILING @REQ-ACTIONS-AI/AC1 @partial
  Scenario: Only what fails
    Checks the list alone.
    Given a passing check, or a failing one
    When the failing checks are listed
    Then the list is empty, or has the failing one

  @SC-ACTIONS-COPY @REQ-ACTIONS-COPY/AC1
  Scenario: Copy a row
    Given a failing pull request
    When it is copied
    Then the clipboard has "[#12 x](https://forge.example/o/r/pull/12) — failing"

  @SC-ACTIONS-FORMAT @REQ-ACTIONS-COPY/AC1 @REQ-ACTIONS-COPY/AC2
  Scenario: Titles are escaped
    Given titles, one with brackets in it
    When each is written as markdown
    Then its status follows the link, and the brackets are escaped
    And sizes, seconds and exact times read as they should
```

[^test-sc-actions-checks-pr]: test/forges.test.js: "checks: GitHub pull request reads stdout even when gh exits non-zero"
[^test-sc-actions-checks-run]: test/forges.test.js: "checks: GitHub run lists jobs with their failed steps"
[^test-sc-actions-checks-forgejo]: test/forges.test.js: "checks: Forgejo run uses the jobs it already has"
[^test-sc-actions-log]: test/forges.test.js: "log: the tail of a failed GitHub run, nothing elsewhere"
[^test-sc-actions-log-tidy]: test/util.test.js: "logTail drops gh's columns, colours and trailing blanks"
[^test-sc-actions-menu]: test/actions.test.js: "each kind, status and forge gets its own actions"
[^test-sc-actions-menu-keys]: test/actions.test.js: "keys are unique"
[^test-sc-actions-menu-names]: test/actions.test.js: "each action has a unique name; only open and copy hand the keyboard back"
[^test-sc-actions-rerun]: test/actions.test.js: "terminal and rerun actions run the right commands in the repo"
[^test-sc-actions-fix]: test/actions.test.js: "the fix prompt lists failing checks, and the chosen AI tool gets it"
[^test-sc-actions-ask]: test/actions.test.js: "ask works with no checks loaded yet"
[^test-sc-actions-failing]: test/actions.test.js: "failingList skips passing checks"
[^test-sc-actions-copy]: test/actions.test.js: "copy puts the row on the clipboard as markdown"
[^test-sc-actions-format]: test/util.test.js: "size, markdown, seconds and exact times"
