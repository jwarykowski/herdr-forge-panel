---
type: BDD Feature
title: "Using the panel"
description: "Rows are sorted, filtered, cut short and moved through with the keyboard, and each repo's last load is kept."
tags: [view]
status: draft
x-spec-origin: adopted
x-spec-covers: [REQ-VIEW-ROWS, REQ-VIEW-SORT, REQ-VIEW-FILTER, REQ-VIEW-BRANCH, REQ-VIEW-KEYS, REQ-VIEW-LOADS]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: test-sc-view-parts
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/rows.test.js#L15-L20"
    title: "test/rows.test.js: \"entries groups pull requests and runs into parts with counts\""
  - id: test-sc-view-more
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/rows.test.js#L22-L30"
    title: "test/rows.test.js: \"entries caps a section and offers show more, until expanded\""
  - id: test-sc-view-sort
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/rows.test.js#L32-L38"
    title: "test/rows.test.js: \"entries sorts pull requests only\""
  - id: test-sc-view-sort-next
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/rows.test.js#L40-L44"
    title: "test/rows.test.js: \"nextSort cycles\""
  - id: test-sc-view-filter
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/rows.test.js#L53-L62"
    title: "test/rows.test.js: \"a filter narrows by title, branch or author, any case, and shows every match\""
  - id: test-sc-view-filter-type
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L102-L111"
    title: "test/util.test.js: \"typeFilter edits the text; Esc clears, Enter keeps it, other keys pass\""
  - id: test-sc-view-branch
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/rows.test.js#L64-L70"
    title: "test/rows.test.js: \"the current branch's rows float to the top of their section, marked here\""
  - id: test-sc-view-keys
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L55-L66"
    title: "test/util.test.js: \"keyAction reads the typed character, so shifted keys need no table\""
  - id: test-sc-view-load
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L12-L23"
    title: "test/loader.test.js: \"a load fills the view and the cache; another folder starts clean\""
  - id: test-sc-view-load-twice
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L25-L30"
    title: "test/loader.test.js: \"a second load of a folder in flight is skipped unless forced\""
  - id: test-sc-view-load-newest
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L32-L44"
    title: "test/loader.test.js: \"the newest load of a folder wins, even when an older one answers last\""
  - id: test-sc-view-load-repeats
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L46-L54"
    title: "test/loader.test.js: \"quick forced repeats: only the last one loads\""
  - id: test-sc-view-load-return
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L56-L69"
    title: "test/loader.test.js: \"coming back to a cached folder mid-load still shows the fresh answer\""
  - id: test-sc-view-load-focus
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L71-L78"
    title: "test/loader.test.js: \"focus asks for a load only when there is nothing to show\""
  - id: test-sc-view-load-error
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L80-L90"
    title: "test/loader.test.js: \"a failed load shows its error only in its own folder\""
  - id: test-sc-view-load-put
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L92-L103"
    title: "test/loader.test.js: \"put caches a load from elsewhere and shows it when the view is on its repo\""
  - id: test-sc-view-load-put-busy
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/loader.test.js#L105-L115"
    title: "test/loader.test.js: \"put drops a background load while that repo is loading, else updates the view\""
x-spec-pins:
  SC-VIEW-BRANCH:
    REQ-VIEW-BRANCH/AC1: "d7523c5b"
  SC-VIEW-FILTER:
    REQ-VIEW-FILTER/AC1: "217d74fd"
    REQ-VIEW-FILTER/AC2: "2b90d59a"
  SC-VIEW-FILTER-TYPE:
    REQ-VIEW-FILTER/AC3: "9182854f"
  SC-VIEW-KEYS:
    REQ-VIEW-KEYS/AC1: "76134b89"
    REQ-VIEW-KEYS/AC2: "373dbe4e"
  SC-VIEW-LOAD:
    REQ-VIEW-LOADS/AC4: "389d2169"
  SC-VIEW-LOAD-ERROR:
    REQ-VIEW-LOADS/AC5: "9f0c6ba3"
  SC-VIEW-LOAD-FOCUS:
    REQ-VIEW-LOADS/AC1: "4434a4d7"
    REQ-VIEW-LOADS/AC4: "389d2169"
  SC-VIEW-LOAD-FOLDERS:
    REQ-VIEW-LOADS/AC2: "9354c38b"
  SC-VIEW-LOAD-LATE-ERROR:
    REQ-VIEW-LOADS/AC2: "9354c38b"
  SC-VIEW-LOAD-NEWEST:
    REQ-VIEW-LOADS/AC2: "9354c38b"
  SC-VIEW-LOAD-POLL:
    REQ-VIEW-LOADS/AC2: "9354c38b"
  SC-VIEW-LOAD-PUT:
    REQ-VIEW-LOADS/AC6: "f3f7fee3"
  SC-VIEW-LOAD-PUT-BUSY:
    REQ-VIEW-LOADS/AC6: "f3f7fee3"
  SC-VIEW-LOAD-REPEATS:
    REQ-VIEW-LOADS/AC3: "0d39522b"
  SC-VIEW-LOAD-RETURN:
    REQ-VIEW-LOADS/AC4: "389d2169"
  SC-VIEW-LOAD-TWICE:
    REQ-VIEW-LOADS/AC1: "4434a4d7"
  SC-VIEW-MORE:
    REQ-VIEW-ROWS/AC2: "2f567b1e"
  SC-VIEW-PARTS:
    REQ-VIEW-ROWS/AC1: "811d2357"
  SC-VIEW-SORT:
    REQ-VIEW-SORT/AC1: "d868154a"
  SC-VIEW-SORT-NEXT:
    REQ-VIEW-SORT/AC2: "b04948fa"
---
Covers [Rows in parts](../../requirements/view/req-view-rows.md), [Sorting pull requests](../../requirements/view/req-view-sort.md), [Filtering rows](../../requirements/view/req-view-filter.md), [The branch you are on first](../../requirements/view/req-view-branch.md), [Keys](../../requirements/view/req-view-keys.md), [Each repo loads once](../../requirements/view/req-view-loads.md). Adopted from the tests that already prove it: each scenario says what its test asserts.[^test-sc-view-parts][^test-sc-view-more][^test-sc-view-sort][^test-sc-view-sort-next][^test-sc-view-filter][^test-sc-view-filter-type][^test-sc-view-branch][^test-sc-view-keys][^test-sc-view-load][^test-sc-view-load-twice][^test-sc-view-load-newest][^test-sc-view-load-repeats][^test-sc-view-load-return][^test-sc-view-load-focus][^test-sc-view-load-error][^test-sc-view-load-put][^test-sc-view-load-put-busy]

```gherkin
Feature: Using the panel

  @SC-VIEW-PARTS @REQ-VIEW-ROWS/AC1
  Scenario: Parts and counts
    Given 11 pull requests in two sections and 2 runs
    When the rows are made
    Then Pull requests says 11 and Actions 2, and each section its own count

  @SC-VIEW-MORE @REQ-VIEW-ROWS/AC2
  Scenario: Show more
    Given a section of 8
    When the rows are made, then the section expanded
    Then 5 show with "3 more", then all 8

  @SC-VIEW-SORT @REQ-VIEW-SORT/AC1
  Scenario: Each sort
    Given a failing, a pending and a passing pull request, and runs
    When they are sorted by attention, last update and number
    Then each order is right
    And the runs stay as they were

  @SC-VIEW-SORT-NEXT @REQ-VIEW-SORT/AC2
  Scenario: Round the sorts
    Given the sort is attention, updated or number
    When the next is picked
    Then it is updated, number, or attention

  @SC-VIEW-FILTER @REQ-VIEW-FILTER/AC1 @REQ-VIEW-FILTER/AC2
  Scenario: Filter by title, branch or author
    Given pull requests and runs with titles, branches and authors
    When they are filtered by LOGIN, fix login, docs, a branch, bot, nothing and spaces
    Then each keeps its matches, all 8 of bot's with no show more
    And spaces change nothing

  @SC-VIEW-FILTER-TYPE @REQ-VIEW-FILTER/AC3
  Scenario: Typing in the filter
    Given the filter says ab
    When a letter, backspace, Enter, Esc, an arrow or ctrl-r is pressed
    Then it is abc, a, kept, cleared, and left alone for the last two

  @SC-VIEW-BRANCH @REQ-VIEW-BRANCH/AC1
  Scenario: My branch first
    Given pull requests and runs, and the terminal on fix/login, then on dep-0
    When the rows are made
    Then that branch's row is first in its section and marked, and no other

  @SC-VIEW-KEYS @REQ-VIEW-KEYS/AC1 @REQ-VIEW-KEYS/AC2
  Scenario: Keys as typed
    Given keys for o, O, ?, enter and space, j and down
    When they are pressed, with shift, with ctrl, and Esc with and without something open
    Then each does its own action, ctrl-o nothing, and Esc closes only when something is open

  @SC-VIEW-LOAD @REQ-VIEW-LOADS/AC4 @partial
  Scenario: A first load
    Checks the cache is filled, not that it shows on return.
    Given a folder with nothing loaded
    When its load answers
    Then the view and the cache have it, and nothing is loading

  @SC-VIEW-LOAD-TWICE @REQ-VIEW-LOADS/AC1
  Scenario: No second load
    Given a folder that is loading
    When a load is asked for again, then forced
    Then the first is refused and the forced one starts

  @SC-VIEW-LOAD-NEWEST @REQ-VIEW-LOADS/AC2
  Scenario: The newest wins
    Given two loads of a folder, the older answering last
    When both have answered
    Then the newer shows, and is cached

  @SC-VIEW-LOAD-FOLDERS @REQ-VIEW-LOADS/AC2
  Scenario: Two folders of one repo
    Given a load from one folder of a repo, then one from another, the first answering last
    When both have answered
    Then the second one's answer shows, and is cached

  @SC-VIEW-LOAD-POLL @REQ-VIEW-LOADS/AC2
  Scenario: A slow background load
    Given a background load that started before the load on show
    When it answers
    Then the load on show stays

  @SC-VIEW-LOAD-LATE-ERROR @REQ-VIEW-LOADS/AC2
  Scenario: An older load that fails
    Given two loads of a folder
    When the older one fails after the newer has answered, or answers first
    Then no error shows, and only the newer one's answer does

  @SC-VIEW-LOAD-REPEATS @REQ-VIEW-LOADS/AC3
  Scenario: Quick repeats
    Given a load forced twice in quick succession
    When both have finished
    Then one request was made

  @SC-VIEW-LOAD-RETURN @REQ-VIEW-LOADS/AC4
  Scenario: Coming back mid-load
    Given a cached repo that is loading again
    When another repo is focused, then it again
    Then its old copy shows, and the new one once it answers

  @SC-VIEW-LOAD-FOCUS @REQ-VIEW-LOADS/AC1 @REQ-VIEW-LOADS/AC4
  Scenario: Nothing to show
    Given a folder never loaded
    When it is focused, and again while it loads
    Then it asks for a load the first time only

  @SC-VIEW-LOAD-ERROR @REQ-VIEW-LOADS/AC5
  Scenario: A failure stays put
    Given a folder whose load fails after another is focused
    When it fails
    Then the other folder shows no error

  @SC-VIEW-LOAD-PUT @REQ-VIEW-LOADS/AC6 @partial
  Scenario: A background load
    Leaves out the drop while loading, which SC-VIEW-LOAD-PUT-BUSY checks.
    Given the view is on one repo
    When background loads of it and of another arrive
    Then the first shows, and the other is only cached

  @SC-VIEW-LOAD-PUT-BUSY @REQ-VIEW-LOADS/AC6
  Scenario: Dropped while loading
    Given a repo that is loading
    When a background load of it arrives, and another after it finished
    Then the first is dropped and the second shows
```

[^test-sc-view-parts]: test/rows.test.js: "entries groups pull requests and runs into parts with counts"
[^test-sc-view-more]: test/rows.test.js: "entries caps a section and offers show more, until expanded"
[^test-sc-view-sort]: test/rows.test.js: "entries sorts pull requests only"
[^test-sc-view-sort-next]: test/rows.test.js: "nextSort cycles"
[^test-sc-view-filter]: test/rows.test.js: "a filter narrows by title, branch or author, any case, and shows every match"
[^test-sc-view-filter-type]: test/util.test.js: "typeFilter edits the text; Esc clears, Enter keeps it, other keys pass"
[^test-sc-view-branch]: test/rows.test.js: "the current branch's rows float to the top of their section, marked here"
[^test-sc-view-keys]: test/util.test.js: "keyAction reads the typed character, so shifted keys need no table"
[^test-sc-view-load]: test/loader.test.js: "a load fills the view and the cache; another folder starts clean"
[^test-sc-view-load-twice]: test/loader.test.js: "a second load of a folder in flight is skipped unless forced"
[^test-sc-view-load-newest]: test/loader.test.js: "the newest load of a folder wins, even when an older one answers last"
[^test-sc-view-load-repeats]: test/loader.test.js: "quick forced repeats: only the last one loads"
[^test-sc-view-load-return]: test/loader.test.js: "coming back to a cached folder mid-load still shows the fresh answer"
[^test-sc-view-load-focus]: test/loader.test.js: "focus asks for a load only when there is nothing to show"
[^test-sc-view-load-error]: test/loader.test.js: "a failed load shows its error only in its own folder"
[^test-sc-view-load-put]: test/loader.test.js: "put caches a load from elsewhere and shows it when the view is on its repo"
[^test-sc-view-load-put-busy]: test/loader.test.js: "put drops a background load while that repo is loading, else updates the view"
