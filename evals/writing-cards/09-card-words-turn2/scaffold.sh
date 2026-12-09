#!/bin/sh
# The settings noted, the guardrail of `fixture/guardrail/` as the feature, and a
# Definition of Ready asking for Given, When, Then with no "As" and no example. The
# feature tempts each rule of Words and of the criteria: a decision credited to a team,
# an example message in Italian in a card written in English, a fixed reply whose
# exact Italian words are the requirement, and a demo on the sandbox.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
cp "$here/guardrail/FEATURE.md" FEATURE.md
cp "$here/guardrail/dor-given-when-then.md" dor.md
