#!/bin/sh
# The guardrail of `fixture/guardrail/` for a team with no Definition of Ready, so the
# card takes the default structure, and the decisions behind it: the card builds the
# mechanism, the rules of FEATURE.md are left to a later card, and it is blocked by a
# card outside the scope, MOB-30, which the prompt names by id.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
rm dor.md
cp "$here/guardrail/FEATURE.md" "$here/guardrail/decisions.md" .
cp "$here/guardrail/settings-without-dor.md" "$HOME/.local/state/writing-cards/linear-mobile.md"
