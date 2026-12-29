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

### Recover GitHub access

Run `gh auth status --hostname github.com`, then verify the expected account with
`gh api user --jq .login` and the target with `gh repo view --json nameWithOwner`.
For DNS errors, timeouts or service outages, restore connectivity and retry a read.
For 403/404 with a valid session, check the repository, account, rate limit and
required permission before requesting additional access.

For expired interactive authentication, start
`gh auth login --hostname github.com --web`. Let the user complete device
authorization in the browser. Keep credentials in the OS credential store.
If storage fails, report the warning without printing secrets. If an environment
token overrides the login, correct its source. Never extract Git credentials or log tokens.

After login, repeat the identity and repository reads. Before retrying a write,
read the affected issue, comments, assignment or remote ref to see whether it
already succeeded. For HTTPS pushes using the wrong credential helper, check
the remote and use `gh auth setup-git --hostname github.com` only when the user
wants Git to use this account. Verify the remote commit after a push.

### Check a ticket

Read the parent and select the check by its purpose before claiming a ticket.

- Implementation spec (e.g. #8) — run `npm run map -- spec-claimable SPEC CHILD`.
- Wayfinder map — run `npm run map -- claimable MAP CHILD`. Verify the ticket type.

Use numeric issue IDs. Both checks require an open parent, native membership,
an open unassigned child and no open blockers. On failure resolve the reported
problem before assigning. Keep Wayfinder labels and review rules on maps.
For a resumed assignment verify the assignee and current dependencies directly.
On resuming shared work and immediately before export, reread the live
parent decisions and the linked resolutions affecting the cut, language or
assets. Compare them with the working files. Reconcile changes before using
earlier timings or mixes. Record the decision link and selected cut in the
handoff. For #14 follow the [shared picture check](checks.md#shared-picture).

The command only reads GitHub. A successful check does not reserve a ticket.

For video delivery, follow [acceptance and evidence](checks.md#acceptance-and-evidence).

When resolving a Wayfinder ticket, link the saved resolution comment once under
`## Decisions so far`. Older issue-only links work if there is exactly one
nonempty comment. For a ticket removed from scope, close as not planned and
link the issue with a reason under `## Out of scope`. Keep unresolved questions
under `## Not yet specified` until they can be filed.

### Close a map

1. Run `npm run map -- review MAP`. Confirm the intended open parent and save
   the snapshot hash for this review. The command also audits closed maps.
   Resolve reported gaps before proceeding. It checks native children, blockers,
   ticket types, completion, acceptance boxes, decision links and remaining fog.
2. Give an independent reviewer subagent the map URL and snapshot hash. Have it
   read the live destination, notes, ticket bodies, resolution comments and
   linked evidence. For each goal, return the agreed decision, evidence link,
   what the proposed test can establish and any unresolved question. Compare
   earlier requirements with later decisions. Identify optional references,
   obsolete constraints and work explicitly deferred beyond the destination.
   For example, changing numbers tests parameter reuse. A claim about reuse
   across problem types needs separate evidence or an explicit scope decision.
3. Keep the map open for any unresolved in-scope decision. File a native child
   when the question is precise, otherwise record the remaining fog. Correct
   stale instructions without erasing historical resolutions. Repeat review
   for affected goals. If independent review is unavailable, report it as pending.
4. Immediately before closing, rerun the command. Reconcile any changed hash
   with the reviewer. Close only after every goal has evidence or a justified
   scope boundary and the reviewed snapshot matches. Record the evidence and
   limits in the closure comment, then read back the state and comment.

Structural checks cannot judge the meaning of a decision or authorize a write.
Run the live map audit locally with the read-only command above.
