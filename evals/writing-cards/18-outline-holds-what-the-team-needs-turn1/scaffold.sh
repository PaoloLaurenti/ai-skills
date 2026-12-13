#!/bin/sh
# The guardrail of `fixture/guardrail/` for a team whose Definition of Ready opens on a
# Goal, with notes from the backend lead on how the code will hold it: names a builder
# finds while building, which the team does not need to start the work, so the outline
# leaves them out.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
cp "$here/guardrail/dor-goal-first.md" dor.md
cp "$here/guardrail/FEATURE.md" FEATURE.md
cat >>FEATURE.md <<'END'

Notes from the backend lead: the number of new replies lives in the setting
`GUARDRAIL_MAX_ATTEMPTS`, read in `backend/src/guardrail/config.rs`; each check opens the
trace span `guardrail.check`; the second model's prompt is version 3 of
`guardrail-prompt.md`.
END
