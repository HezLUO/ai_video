# Repository checks

Use Node.js 22, npm and Google Chrome. Run `npm ci --ignore-scripts` from
the repository root, then `npm run check`. This runs the offline tracker
and media tests and renders both storyboard variants at 320 × 568 and
390 × 844. No GitHub credentials are needed.

## Local automation

Run `git config --local core.hooksPath .githooks` in a fresh clone to enable
the local pre-push hook. Check for existing custom hooks first. When pushing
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
Review transitions, legibility and teaching quality on a phone.

## Sample exports

Install FFmpeg with ffprobe. Run `npm run video -- path/to/sample.mp4` for
each export. Multiple paths are supported. The local hook also checks tracked MP4 files
under `exports/`. Keep private assets and unpublished renders local.

The check reads container metadata, duration, upright 1080 × 1920 dimensions,
average 30 fps and audio track presence. Watch the full export with and
without sound to verify playback, sound effects, sync, glyphs, interface
clearance and reasoning. Track presence alone cannot establish audibility.

## GitHub

See [ticket and map checks](issue-tracker.md#check-a-ticket). The read-only
checker adapts tracker-snapshot and tracker-decision to the repository found
by gh. It reads native relationships and verifies decision links without
writing to GitHub or depending on another checkout.
