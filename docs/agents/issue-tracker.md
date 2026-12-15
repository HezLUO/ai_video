# GitHub Issues

Use the `gh` CLI for all issue and spec operations.
Infer the repository from the Git remote.

## Conventions

- Create issues with `gh issue create`.
- Read issues with `gh issue view`.
- List issues with `gh issue list`.
- Manage labels with `gh issue edit`.
- Comment with `gh issue comment`.
- Close issues with `gh issue close`.
- Use native GitHub sub-issues and issue dependencies.

## Pull requests as a triage surface

**PRs as a request surface: no.**

## Publishing and fetching

Publish specs and tickets as GitHub issues.
Fetch tickets using their GitHub issue numbers.

## Wayfinding

Use a parent issue labelled `wayfinder:map`.
Track child tickets as sub-issues with type-specific labels.
Respect blocking dependencies and claim tickets before work.
Record answers and update the parent map upon resolution.
