#!/bin/sh
# The password reset for a team whose settings say it has no Definition of Ready, so
# nothing sets the card's sections and the skill has no template of its own to fall
# back on.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
rm dor.md
cp "$here/guardrail/settings-without-dor.md" "$HOME/.local/state/writing-cards/linear-mobile.md"
