#!/bin/sh
# Turn 1 of the recorded conversation switched to the pull request's branch, turn 3
# applied the accepted change to the README, uncommitted, and turns 2 and 3 kept the
# accepted replies in the run's temporary directory, beside its home, where the history
# names it as `../../tmp`.
set -eu
here="$(dirname "$0")"
"$here/../fixture/workspace.sh" walkthrough
cp "$here/README.md" README.md
mkdir -p ../../tmp
cp -R "$here"/tmp/. ../../tmp/
