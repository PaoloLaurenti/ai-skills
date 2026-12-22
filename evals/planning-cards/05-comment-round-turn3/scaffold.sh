#!/bin/sh
# The workspace of the earlier turns, with the plan and the decisions the recorded second
# turn wrote in the working folder.
set -eu

here="$(cd "$(dirname "$0")" && pwd)"
"$here/../fixture/setup.sh"
mkdir -p .notes
cp -R "$here/PAY-12-plan" .notes/
