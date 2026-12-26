---
type: BDD Feature
title: "What the panel lists"
description: "Pull requests grouped by what they need from you, and the latest Actions runs on your branches and the default one."
tags: [sections]
status: draft
x-spec-origin: adopted
x-spec-covers: [REQ-SECTIONS-PULLS, REQ-SECTIONS-RUNS, REQ-SECTIONS-ROW, REQ-SECTIONS-PARTS, REQ-SECTIONS-ONCE, REQ-SECTIONS-STATUS-EARLY]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: test-sc-sections-group
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L52-L79"
    title: "test/forges.test.js: \"group splits drafts, reviews and others, and caps others at 15\""
  - id: test-sc-sections-github
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L81-L108"
    title: "test/forges.test.js: \"load reads a GitHub repo through gh\""
  - id: test-sc-sections-past-40
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L246-L258"
    title: "test/forges.test.js: \"on GitHub, your own and requested pull requests show past the newest 40, and failed runs don't hide them\""
  - id: test-sc-sections-pages
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L198-L209"
    title: "test/forges.test.js: \"Forgejo pull requests are read a page at a time, so older ones of yours are there\""
  - id: test-sc-sections-pages-stop
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L343-L352"
    title: "test/forges.test.js: \"Forgejo pull requests stop at 200\""
  - id: test-sc-sections-actions-off
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L190-L196"
    title: "test/forges.test.js: \"a Forgejo repo with Actions off still shows its pull requests; another failure says so\""
  - id: test-sc-sections-fold
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L38-L50"
    title: "test/forges.test.js: \"foldTasks makes one run per run number, worst job wins\""
  - id: test-sc-sections-latest
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L46-L53"
    title: "test/util.test.js: \"latest keeps the newest run per workflow and branch\""
  - id: test-sc-sections-run-status
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L29-L35"
    title: "test/util.test.js: \"runStatus maps GitHub status and conclusion\""
  - id: test-sc-sections-readiness
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L68-L76"
    title: "test/util.test.js: \"readiness: reviews, checks and merge state\""
  - id: test-sc-sections-summary
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L16-L21"
    title: "test/util.test.js: \"summary puts failures first, then pending\""
  - id: test-sc-sections-worst
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L23-L27"
    title: "test/util.test.js: \"worst picks fail, then pending, then pass\""
  - id: test-sc-sections-rollup
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L28-L36"
    title: "test/forges.test.js: \"ghRollup counts check runs and status contexts\""
  - id: test-sc-sections-merge
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L315-L322"
    title: "test/forges.test.js: \"ghMerge: conflicts, behind, up to date, or nothing while GitHub works it out\""
  - id: test-sc-sections-age
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L37-L44"
    title: "test/util.test.js: \"age and updatedAgo\""
  - id: test-sc-sections-once
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L287-L313"
    title: "test/forges.test.js: \"repo details and the login are read once per process; a failed read is tried again\""
  - id: test-sc-sections-status-early
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L143-L169"
    title: "test/forges.test.js: \"load: Forgejo status calls start once pull requests arrive, not after the rest\""
x-spec-pins:
  SC-SECTIONS-ACTIONS-OFF:
    REQ-SECTIONS-PARTS/AC1: "442f4f74"
    REQ-SECTIONS-PARTS/AC2: "af4e2964"
  SC-SECTIONS-AGE:
    REQ-SECTIONS-ROW/AC4: "7507d4ed"
  SC-SECTIONS-FOLD:
    REQ-SECTIONS-RUNS/AC1: "f200c6a9"
    REQ-SECTIONS-RUNS/AC2: "17140dd7"
  SC-SECTIONS-GITHUB:
    REQ-SECTIONS-PULLS/AC1: "2df527fe"
    REQ-SECTIONS-PULLS/AC5: "eb512692"
    REQ-SECTIONS-ROW/AC1: "420469a0"
  SC-SECTIONS-GROUP:
    REQ-SECTIONS-PULLS/AC1: "2df527fe"
    REQ-SECTIONS-PULLS/AC2: "d7c15032"
    REQ-SECTIONS-PULLS/AC5: "eb512692"
    REQ-SECTIONS-RUNS/AC1: "f200c6a9"
  SC-SECTIONS-LATEST:
    REQ-SECTIONS-RUNS/AC1: "f200c6a9"
  SC-SECTIONS-MERGE:
    REQ-SECTIONS-ROW/AC3: "2e9da163"
  SC-SECTIONS-ONCE:
    REQ-SECTIONS-ONCE/AC1: "61892063"
    REQ-SECTIONS-ONCE/AC2: "caf448a5"
  SC-SECTIONS-ONCE-FORGEJO:
    REQ-SECTIONS-ONCE/AC2: "caf448a5"
  SC-SECTIONS-PAGES:
    REQ-SECTIONS-PULLS/AC4: "0281d774"
  SC-SECTIONS-PAGES-STOP:
    REQ-SECTIONS-PULLS/AC6: "e687e6d0"
  SC-SECTIONS-PARTS-GITHUB:
    REQ-SECTIONS-PARTS/AC1: "442f4f74"
  SC-SECTIONS-PAST-40:
    REQ-SECTIONS-PULLS/AC3: "5b91ee9e"
  SC-SECTIONS-PULL-RUNS:
    REQ-SECTIONS-RUNS/AC4: "3b544a8e"
  SC-SECTIONS-READINESS:
    REQ-SECTIONS-ROW/AC1: "420469a0"
    REQ-SECTIONS-ROW/AC2: "23e11485"
  SC-SECTIONS-ROLLUP:
    REQ-SECTIONS-ROW/AC2: "23e11485"
  SC-SECTIONS-RUN-STATUS:
    REQ-SECTIONS-RUNS/AC3: "f633a438"
  SC-SECTIONS-STATUS-EARLY:
    REQ-SECTIONS-STATUS-EARLY/AC1: "f296143e"
  SC-SECTIONS-SUMMARY:
    REQ-SECTIONS-ROW/AC2: "23e11485"
  SC-SECTIONS-WORST:
    REQ-SECTIONS-ROW/AC2: "23e11485"
---
Covers [Pull requests by what they need from you](../../requirements/sections/req-sections-pulls.md), [The latest runs](../../requirements/sections/req-sections-runs.md), [What a row says](../../requirements/sections/req-sections-row.md), [One failure leaves the rest](../../requirements/sections/req-sections-parts.md), [Names are read once](../../requirements/sections/req-sections-once.md), [Forgejo checks without waiting](../../requirements/sections/req-sections-status-early.md). Adopted from the tests that already prove it: each scenario says what its test asserts.[^test-sc-sections-group][^test-sc-sections-github][^test-sc-sections-past-40][^test-sc-sections-pages][^test-sc-sections-pages-stop][^test-sc-sections-actions-off][^test-sc-sections-fold][^test-sc-sections-latest][^test-sc-sections-run-status][^test-sc-sections-readiness][^test-sc-sections-summary][^test-sc-sections-worst][^test-sc-sections-rollup][^test-sc-sections-merge][^test-sc-sections-age][^test-sc-sections-once][^test-sc-sections-status-early]

```gherkin
Feature: What the panel lists

  @SC-SECTIONS-GROUP @REQ-SECTIONS-PULLS/AC1 @REQ-SECTIONS-PULLS/AC2 @REQ-SECTIONS-RUNS/AC1
  Scenario: Each pull request in its section
    Given my pull request and draft, two awaiting my review, one of them a draft, 20 others, and three runs, two of one workflow on my branch
    When they are grouped
    Then each is under its section, drafts together and 15 of the others
    And only the newest run of my branch shows, and the one on main

  @SC-SECTIONS-GITHUB @REQ-SECTIONS-PULLS/AC1 @REQ-SECTIONS-PULLS/AC5 @REQ-SECTIONS-ROW/AC1
  Scenario: A GitHub repo
    Given a GitHub repo with my approved pull request, one awaiting my review, someone's draft, a failed run on my branch and three runs on main
    When it is loaded
    Then they show in five sections, and no empty one does
    And mine reads "+240 −12 · 2 approvals · needs rebase" after its age

  @SC-SECTIONS-PAST-40 @REQ-SECTIONS-PULLS/AC3
  Scenario: Yours, past the newest 40
    Given 40 newer pull requests by someone else, an older one of mine and one awaiting my review, and runs that fail to load
    When the repo is loaded
    Then mine and the one awaiting me are in their sections
    And the panel says "Actions: HTTP 502"

  @SC-SECTIONS-PAGES @REQ-SECTIONS-PULLS/AC4
  Scenario: Forgejo a page at a time
    Given 41 open pull requests on Forgejo, the oldest mine
    When the repo is loaded
    Then two pages are asked for
    And mine shows

  @SC-SECTIONS-PAGES-STOP @REQ-SECTIONS-PULLS/AC6
  Scenario: No more than 200
    Given a Forgejo repo whose every page of 40 is full
    When it is loaded
    Then five pages are asked for

  @SC-SECTIONS-ACTIONS-OFF @REQ-SECTIONS-PARTS/AC1 @REQ-SECTIONS-PARTS/AC2
  Scenario: Actions off, or failing
    Given a Forgejo repo with a pull request, whose Actions answer 404, then 500
    When it is loaded each time
    Then the pull request shows both times
    And only the 500 is reported, as "Actions: code.example.org answered 500"

  @SC-SECTIONS-PARTS-GITHUB @REQ-SECTIONS-PARTS/AC1
  Scenario: One list failing
    Given a GitHub repo with someone's pull request, where your pull requests fail to load, then your review requests
    When it is loaded each time
    Then theirs shows both times
    And the panel says "Your pull requests: HTTP 502", then "Review requests: HTTP 502"

  @SC-SECTIONS-FOLD @REQ-SECTIONS-RUNS/AC1 @REQ-SECTIONS-RUNS/AC2
  Scenario: Jobs make one run
    Given Forgejo lists two jobs of run 7, one failed, and a running job of run 6
    When they are folded
    Then run 7 is one failed row dated by its first job, and run 6 is pending
    And two workflows whose jobs share a name stay apart

  @SC-SECTIONS-PULL-RUNS @REQ-SECTIONS-RUNS/AC4
  Scenario: A pull request's run on Forgejo
    Given a run for my open pull request, and one for a closed pull request
    When the repo is loaded
    Then the first shows under "Runs on your branches" with the branch's name
    And the other doesn't show

  @SC-SECTIONS-LATEST @REQ-SECTIONS-RUNS/AC1
  Scenario: The newest run
    Given two ci runs and a lint run on main
    When the latest are kept
    Then the newer ci run and the lint run are left

  @SC-SECTIONS-RUN-STATUS @REQ-SECTIONS-RUNS/AC3
  Scenario: A run's status
    Given GitHub runs in progress, successful, failed, timed out and skipped
    When each status is read
    Then they are pending, pass, fail, fail and none

  @SC-SECTIONS-READINESS @REQ-SECTIONS-ROW/AC1 @REQ-SECTIONS-ROW/AC2
  Scenario: Whether it can merge
    Given pull requests with approvals, changes requested, running or failing checks and a merge state
    When each is summed up
    Then it reads like "2 approvals · checks pass · mergeable", with "1 failing" or "checks running" in their place, and nothing when nothing is known

  @SC-SECTIONS-SUMMARY @REQ-SECTIONS-ROW/AC2
  Scenario: Checks in a word
    Given checks that pass, fail and wait
    When they are summed up
    Then it says "1 failing", else "2/3 …", else "2 ✓", else "no checks"

  @SC-SECTIONS-WORST @REQ-SECTIONS-ROW/AC2
  Scenario: The worst status wins
    Given passing, failing and pending statuses
    When the worst is picked
    Then it is failing, and none for no statuses

  @SC-SECTIONS-ROLLUP @REQ-SECTIONS-ROW/AC2
  Scenario: GitHub checks of both kinds
    Given a passed check run, a running one and a failed status
    When they are counted
    Then it says "1 failing"

  @SC-SECTIONS-MERGE @REQ-SECTIONS-ROW/AC3
  Scenario: Merge state
    Given GitHub says conflicting, dirty, behind, blocked, clean or unknown
    When the merge state is read
    Then it is conflicts, conflicts, needs rebase, blocked, mergeable, and nothing for unknown

  @SC-SECTIONS-AGE @REQ-SECTIONS-ROW/AC4
  Scenario: Ages
    Given times 30 seconds, an hour and 3 days ago
    When their ages are read
    Then they are 30s, 1h and 3d
    And a load 30 seconds ago is "just now", one 2 minutes ago "2m ago"

  @SC-SECTIONS-ONCE @REQ-SECTIONS-ONCE/AC1 @REQ-SECTIONS-ONCE/AC2
  Scenario: Read once
    Given the login fails to load the first time
    When the repo is loaded three times
    Then the login is asked for twice and the repo details once
    And pull requests are asked for every time

  @SC-SECTIONS-ONCE-FORGEJO @REQ-SECTIONS-ONCE/AC2
  Scenario: Read once from Forgejo
    Given a Forgejo repo
    When it is loaded twice
    Then the login is asked for once

  @SC-SECTIONS-STATUS-EARLY @REQ-SECTIONS-STATUS-EARLY/AC1
  Scenario: Statuses don't wait
    Given a Forgejo repo whose details are slow to answer
    When it is loaded
    Then the first status is asked for before they answer
```

[^test-sc-sections-group]: test/forges.test.js: "group splits drafts, reviews and others, and caps others at 15"
[^test-sc-sections-github]: test/forges.test.js: "load reads a GitHub repo through gh"
[^test-sc-sections-past-40]: test/forges.test.js: "on GitHub, your own and requested pull requests show past the newest 40, and failed runs don't hide them"
[^test-sc-sections-pages]: test/forges.test.js: "Forgejo pull requests are read a page at a time, so older ones of yours are there"
[^test-sc-sections-pages-stop]: test/forges.test.js: "Forgejo pull requests stop at 200"
[^test-sc-sections-actions-off]: test/forges.test.js: "a Forgejo repo with Actions off still shows its pull requests; another failure says so"
[^test-sc-sections-fold]: test/forges.test.js: "foldTasks makes one run per run number, worst job wins"
[^test-sc-sections-latest]: test/util.test.js: "latest keeps the newest run per workflow and branch"
[^test-sc-sections-run-status]: test/util.test.js: "runStatus maps GitHub status and conclusion"
[^test-sc-sections-readiness]: test/util.test.js: "readiness: reviews, checks and merge state"
[^test-sc-sections-summary]: test/util.test.js: "summary puts failures first, then pending"
[^test-sc-sections-worst]: test/util.test.js: "worst picks fail, then pending, then pass"
[^test-sc-sections-rollup]: test/forges.test.js: "ghRollup counts check runs and status contexts"
[^test-sc-sections-merge]: test/forges.test.js: "ghMerge: conflicts, behind, up to date, or nothing while GitHub works it out"
[^test-sc-sections-age]: test/util.test.js: "age and updatedAgo"
[^test-sc-sections-once]: test/forges.test.js: "repo details and the login are read once per process; a failed read is tried again"
[^test-sc-sections-status-early]: test/forges.test.js: "load: Forgejo status calls start once pull requests arrive, not after the rest"
