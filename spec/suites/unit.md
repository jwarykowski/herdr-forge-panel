---
type: Test Suite
title: "Unit tests"
description: "The node:test suite under test/: everything but the view."
resource: "https://code.warykowski.io/jwarykowski/herdr-forge-panel"
x-spec-runner: node:test
x-spec-command: "mkdir -p reports && node --test --test-reporter=junit --test-reporter-destination=reports/junit.xml"
x-spec-mode: framework
x-spec-results: reports/junit.xml
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T03:58:46Z" }
---
Each test's name starts with its scenario's ID. Runs:

* [Finding the repo](../features/repo/repo.md)
* [What the panel lists](../features/sections/sections.md)
* [Using the panel](../features/view/view.md)
* [Details and actions](../features/actions/actions.md)
* [What is new](../features/notify/notify.md)
