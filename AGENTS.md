# Video production

- First turn — identify the reference video or storyboard template and match
  its framing, pacing and scene structure. Ask the owner immediately if unspecified.
- External audio or media — follow [asset selection](docs/agents/checks.md#asset-selection).
  If a browser download gate blocks access, ask the owner in the first reply
  to place the file in `.orca/drops/`.
- Multiple scenes or variants — show one scene preview and a summary of changes
  from the reference. Render the batch after the owner confirms both.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues.
For GitHub authentication failures, ticket claims and resolution, use the
[tracker guide](docs/agents/issue-tracker.md). Before closing a Wayfinder map,
run the [map check and independent subagent review](docs/agents/issue-tracker.md#close-a-map).

### Verification

When resuming voiceover, music or shared picture work and before exporting,
[refresh the parent decisions](docs/agents/issue-tracker.md#check-a-ticket).
For #14 use the [shared picture check](docs/agents/checks.md#shared-picture).
For changes to checks, storyboards or video exports, follow the
[repository checks](docs/agents/checks.md).

### Triage labels

Use the five default triage labels.
See `~/repo/home-repo/docs/agents/triage-labels.md` if available. Otherwise use needs-triage, needs-info, ready-for-agent, ready-for-human and wontfix.

### Domain docs

Single-context layout with a root glossary and architecture
decision records in `docs/adr/`.
See `~/repo/home-repo/docs/agents/domain.md` if available. Use the glossary and flag conflicts with relevant decisions.
