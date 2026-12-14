#!/bin/sh
# No setting noted, as in `01`, but the Definition of Ready states the cards' language
# and the not-ready status, and the Definition of Done sits beside it: settings the skill
# can find in a source, and must show as found and not confirmed.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh"
cp "$here/dor-with-settings.md" dor.md
cp "$here/dod.md" dod.md
