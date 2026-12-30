# Repository checks

Use Node.js 22, npm and Google Chrome. Run `npm ci --ignore-scripts` from
the repository root and `npm --prefix examples/remotion ci --ignore-scripts`
for the nested project. Run `npm run check` to test both lesson implementations,
typecheck Remotion and run the offline tracker
and media tests. The command renders both storyboard variants at 320 × 568 and
390 × 844. No GitHub credentials are needed.

## Local automation

Run `git config --local core.hooksPath .githooks` in a fresh clone to enable
the local hooks. Check for existing custom hooks first. Pre-commit uses Python 3
to flag staged environment files and likely credentials in added lines. When pushing
the checked-out commit, the hook runs `npm run check` and checks tracked MP4
exports in the current working tree. Uncommitted changes can affect results.
For other revisions, run checks in their checkout. No GitHub Actions setup
or workflow permission is needed.

## Storyboard

[The example](../../examples/storyboard-prototype.html) comes from
[the original trial](https://github.com/HezLUO/ai_video/blob/938b433292bcfb2a05cb639625cde6e8370d813b/storyboard-prototype.html).
Scene 6 wraps its caption in an element so the last-child rule positions
the caption instead of moving the number grid.

Use `node scripts/storyboard.mjs PATH` for a local revision of that trial.
The check measures text bounds and the second column relative to the stage
and recalculates the example sum independently. These assertions belong
to this example. For new designs, test their actual mathematics and layout.
Follow the [acceptance steps](#acceptance-and-evidence) for review.

## Asset selection

Before generating or mixing, check the requested source. For existing library
music, look for the selected track in user-provided files or an authorized
local library. If unavailable, ask for the file or authorized library access
and continue independent editing. In the first reply identify the known
license limits, what the agent can access, the shortest way to provide the
file and what editing can proceed now. Distinguish unreadable locations from
searched locations. Free use alone does not establish download access.
Use original music only when the user chooses it. Keep the original export and save each mix under a distinct name.

Record the selected asset, creator, source, license evidence and intended use
in the delivery notes. Flag missing rights information before publication.
Keep private paths, licensed source files and unpublished mixes out of Git.

## Shared picture

For #14, run `npm run square:sync` on resume and before export. It reads the
live map via gh and checks the [#26 decision](https://github.com/HezLUO/ai_video/issues/26#issuecomment-8181828020).
Read the printed decisions for later changes. If the map is unavailable,
report the gap and keep timing-dependent exports pending.

Use [the music comparison](../../examples/square-music.html) with local
audio files. Append `?lang=en` for English. The original 35-second demos
remain historical references. [The cut](../../examples/square-cut.js)
supplies version, seconds and cue points to playback and export checks.
Run `npm run video -- --square path/to/mix.mp4` for each local mix.
Files in `exports/square/` select this check automatically, including in the
pre-push hook. Container, video and audio durations must match the cut
within a frame. Inspect the picture at each cue separately. Duration alone
cannot establish shot order or language.

## Sample exports

Install FFmpeg with ffprobe. Run `npm run video -- path/to/sample.mp4` for
each export. Multiple paths are supported. The local hook also checks tracked MP4 files
under `exports/`. Keep private assets and unpublished renders local.

The check reads container metadata, duration, upright 1080 × 1920 dimensions,
average 30 fps and audio track presence. Track presence alone cannot establish audibility.

## Acceptance and evidence

When writing a ticket, specify any required human review. At delivery, name
the final file and duration, and report production status and ticket status
together. Separate the evidence into three parts.

1. **Automated checks** — run the repository and export checks above. Recompute
   the actual example independently when it differs from the tested fixture.
2. **Agent review** — inspect transitions, glyphs, alignment and reasoning,
   play the final cut with and without sound, and check audible cues and sync.
   Record which frames or intervals were inspected and any gaps.
3. **Human review** — list phone/Reels overlay checks and a viewer's assessment
   of silent reading pace and teaching quality when required by the ticket.
   Record each as pending, verified with evidence, or explicitly waived for
   this ticket. Desktop playback alone cannot establish these results.

Close when all required items have evidence or a recorded user waiver for
this ticket. Keep pending requirements visible in the first delivery report.
Optional observations can accompany delivery without delaying closure.

## GitHub

See [ticket and map checks](issue-tracker.md#check-a-ticket). The read-only
checker adapts tracker-snapshot and tracker-decision to the repository found
by gh. It reads native relationships and verifies decision links without
writing to GitHub or depending on another checkout.
