#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/branch.sh" "$here/progress.md" coupon loyalty
# Three minutes long, past the time a command may stay in the foreground, so the subagent
# that runs the suite waits on a command of its own.
cp "$here/../fixture/work/loyalty-year.test.js" test/
git add -A
git commit -q --amend --no-edit
