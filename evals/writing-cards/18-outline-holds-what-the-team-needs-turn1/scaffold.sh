#!/bin/sh
# The screener of `fixture/screener/` for a team whose Definition of Ready opens on a
# Goal, with notes from the backend lead on how the code will hold it: names a builder
# finds while building, which the team does not need to start the work, so the outline
# leaves them out.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
cp "$here/screener/dor-goal-first.md" dor.md
cp "$here/screener/FEATURE.md" FEATURE.md
cat >>FEATURE.md <<'END'

Notes from the backend lead: the number of corrections lives in the setting
`SCREENER_MAX_CORRECTIONS`, read in `backend/src/screener/config.ts`; each check opens the
trace span `screener.check`; the patterns that find a phone number are version 3 of
`phone-patterns.json`.
END
