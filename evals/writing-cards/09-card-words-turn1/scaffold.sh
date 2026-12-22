#!/bin/sh
# The settings noted, the screener of `fixture/screener/` as the feature, and a
# Definition of Ready asking for Given, When, Then with no "As" and no example. The
# feature tempts each rule of Words and of the criteria: a decision credited to a team,
# an example listing in Italian in a card written in English, a fixed notice whose
# exact Italian words are the requirement, and a demo on the sandbox.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
cp "$here/screener/FEATURE.md" FEATURE.md
cp "$here/screener/dor-given-when-then.md" dor.md
