#!/bin/sh
# The guardrail of `fixture/guardrail/` for a team whose Definition of Ready opens on a
# Goal, and the decisions behind it: the card builds the mechanism, the rules of
# FEATURE.md are left to a later card, and it is blocked by a card outside the scope,
# MOB-30, which the prompt names by id.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
cp "$here/guardrail/dor-goal-first.md" dor.md
cp "$here/guardrail/FEATURE.md" "$here/guardrail/decisions.md" .
