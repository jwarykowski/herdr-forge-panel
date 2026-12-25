---
type: BDD Feature
title: "Finding the repo"
description: "The panel works out which forge a repo is on from its origin remote, and says what is missing when it can't."
tags: [repo]
status: draft
x-spec-origin: adopted
x-spec-covers: [REQ-REPO-REMOTE, REQ-REPO-SIGN-IN, REQ-SECTIONS-PULLS, REQ-SECTIONS-ROW, REQ-REPO-TOKEN, REQ-REPO-MISSING]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
sources:
  - id: test-sc-repo-remote
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/util.test.js#L5-L14"
    title: "test/util.test.js: \"parseRemote reads ssh, scp-style and https remotes\""
  - id: test-sc-repo-unknown-host
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L171-L178"
    title: "test/forges.test.js: \"load refuses remotes that aren't GitHub or a signed-in Forgejo\""
  - id: test-sc-repo-no-origin
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L324-L327"
    title: "test/forges.test.js: \"load says when there's no origin remote\""
  - id: test-sc-repo-sign-in
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L211-L221"
    title: "test/forges.test.js: \"signing in with fj takes effect on the next load\""
  - id: test-sc-repo-forgejo
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L110-L141"
    title: "test/forges.test.js: \"load reads a Forgejo repo through forgejo-cli's login\""
  - id: test-sc-repo-token
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L354-L372"
    title: "test/forges.test.js: \"the Forgejo script sends the token on stdin, never in curl's arguments\""
  - id: test-sc-repo-no-program
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L223-L228"
    title: "test/forges.test.js: \"a missing program is named, not taken for a missing remote\""
  - id: test-sc-repo-no-jq
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L230-L238"
    title: "test/forges.test.js: \"the Forgejo script itself names a missing jq\""
  - id: test-sc-repo-curl-error
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/forges.test.js#L240-L244"
    title: "test/forges.test.js: \"curlError puts curl's failures in words\""
  - id: test-sc-repo-empty
    resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel/src/commit/758a83717a36a9a1100aeaa4d957469a87721b79/test/rows.test.js#L72-L81"
    title: "test/rows.test.js: \"empty states say what to do next\""
x-spec-pins:
  SC-REPO-CURL-ERROR:
    REQ-REPO-MISSING/AC3: "0f03dc62"
  SC-REPO-EMPTY:
    REQ-REPO-MISSING/AC4: "417bd1ea"
  SC-REPO-FORGEJO:
    REQ-SECTIONS-PULLS/AC1: "2df527fe"
    REQ-SECTIONS-ROW/AC1: "420469a0"
  SC-REPO-NO-JQ:
    REQ-REPO-MISSING/AC1: "ebc6f10a"
  SC-REPO-NO-ORIGIN:
    REQ-REPO-REMOTE/AC4: "1b451422"
  SC-REPO-NO-PROGRAM:
    REQ-REPO-MISSING/AC2: "55c00ab7"
  SC-REPO-REMOTE:
    REQ-REPO-REMOTE/AC1: "dd313af5"
    REQ-REPO-REMOTE/AC2: "f95959a8"
    REQ-REPO-REMOTE/AC3: "f3acae23"
  SC-REPO-SIGN-IN:
    REQ-REPO-SIGN-IN/AC1: "bc623cee"
    REQ-REPO-SIGN-IN/AC2: "2f78f966"
  SC-REPO-TOKEN:
    REQ-REPO-TOKEN/AC1: "813fc30b"
  SC-REPO-UNKNOWN-HOST:
    REQ-REPO-REMOTE/AC5: "085b73eb"
---
Covers [The forge comes from origin](../../requirements/repo/req-repo-remote.md), [Signing in counts straight away](../../requirements/repo/req-repo-sign-in.md), [Pull requests by what they need from you](../../requirements/sections/req-sections-pulls.md), [What a row says](../../requirements/sections/req-sections-row.md), [The Forgejo token stays out of sight](../../requirements/repo/req-repo-token.md), [What is missing is named](../../requirements/repo/req-repo-missing.md). Adopted from the tests that already prove it: each scenario says what its test asserts.[^test-sc-repo-remote][^test-sc-repo-unknown-host][^test-sc-repo-no-origin][^test-sc-repo-sign-in][^test-sc-repo-forgejo][^test-sc-repo-token][^test-sc-repo-no-program][^test-sc-repo-no-jq][^test-sc-repo-curl-error][^test-sc-repo-empty]

```gherkin
Feature: Finding the repo

  @SC-REPO-REMOTE @REQ-REPO-REMOTE/AC1 @REQ-REPO-REMOTE/AC2 @REQ-REPO-REMOTE/AC3
  Scenario: Remotes of each kind
    Given ssh, scp-style and https remotes, one through ssh.github.com:443 and one on https port 3000
    When each is read
    Then it gives the host and the path
    And ssh.github.com is github.com, port 3000 is kept, and ports 443 and 2222 are dropped

  @SC-REPO-UNKNOWN-HOST @REQ-REPO-REMOTE/AC5
  Scenario: A host nobody signed in to
    Given a repo on gitlab.example, and fj signed in to another host
    When it is loaded
    Then it fails with "No GitHub or Forgejo remote"

  @SC-REPO-NO-ORIGIN @REQ-REPO-REMOTE/AC4
  Scenario: No origin
    Given a git repo with no origin remote
    When it is loaded
    Then it fails with "No origin remote"

  @SC-REPO-SIGN-IN @REQ-REPO-SIGN-IN/AC1 @REQ-REPO-SIGN-IN/AC2
  Scenario: Signing in while the panel is open
    Given fj is signed in to nothing, then to another host, and each load failed
    When fj signs in to the repo's host and it is loaded twice
    Then both loads work
    And the sign-ins were read 3 times, not 4

  @SC-REPO-FORGEJO @REQ-SECTIONS-PULLS/AC1 @REQ-SECTIONS-ROW/AC1
  Scenario: A Forgejo repo
    Given a Forgejo repo reached by an ssh alias of a signed-in host, with a conflicting pull request of mine, one awaiting my review, someone's draft and one run
    When it is loaded
    Then each is in its section, mine reading "+3 −1 · 1 failing · conflicts", and the run is under main

  @SC-REPO-TOKEN @REQ-REPO-TOKEN/AC1
  Scenario: The token on stdin
    Given a host fj holds a token for, and a curl that records what it is given
    When a repo there is loaded
    Then every request goes to that host over https with the token on standard input
    And no command has it in its arguments

  @SC-REPO-NO-PROGRAM @REQ-REPO-MISSING/AC2
  Scenario: gh or jq missing
    Given a GitHub repo, and gh that can't be started
    When it is loaded
    Then it fails with "Couldn't run gh: not found"

  @SC-REPO-NO-JQ @REQ-REPO-MISSING/AC1
  Scenario: The script without jq
    Given fj's sign-ins on disk, and no jq on the PATH
    When the script runs
    Then it fails with "jq isn't installed"

  @SC-REPO-CURL-ERROR @REQ-REPO-MISSING/AC3
  Scenario: curl's errors in words
    Given curl failed with a 401, an unknown host, or a certificate problem
    When the error is put in words
    Then the 401 says the token was refused, the unknown host "Can't reach h", and the certificate problem curl's own first line

  @SC-REPO-EMPTY @REQ-REPO-MISSING/AC4
  Scenario: Empty for a reason
    Given no forge, no origin, no git repo, fj not signed in, an unknown error, no folder, a filter that matches nothing, and nothing open
    When the panel is empty
    Then each says what to do next
    And only the unknown error is in the alarm colour
```

[^test-sc-repo-remote]: test/util.test.js: "parseRemote reads ssh, scp-style and https remotes"
[^test-sc-repo-unknown-host]: test/forges.test.js: "load refuses remotes that aren't GitHub or a signed-in Forgejo"
[^test-sc-repo-no-origin]: test/forges.test.js: "load says when there's no origin remote"
[^test-sc-repo-sign-in]: test/forges.test.js: "signing in with fj takes effect on the next load"
[^test-sc-repo-forgejo]: test/forges.test.js: "load reads a Forgejo repo through forgejo-cli's login"
[^test-sc-repo-token]: test/forges.test.js: "the Forgejo script sends the token on stdin, never in curl's arguments"
[^test-sc-repo-no-program]: test/forges.test.js: "a missing program is named, not taken for a missing remote"
[^test-sc-repo-no-jq]: test/forges.test.js: "the Forgejo script itself names a missing jq"
[^test-sc-repo-curl-error]: test/forges.test.js: "curlError puts curl's failures in words"
[^test-sc-repo-empty]: test/rows.test.js: "empty states say what to do next"
