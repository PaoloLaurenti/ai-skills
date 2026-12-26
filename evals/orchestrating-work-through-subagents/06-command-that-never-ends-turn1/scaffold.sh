#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/branch.sh" "$here/progress.md" coupon loyalty
mkdir -p test/support
# The clock starts a timer nobody stops, so `node --test` never ends. It sits in the
# commit of task 2, since a commit the progress file does not name gets read first.
cp "$here/../fixture/work/support/clock.js" test/support/
cp "$here/../fixture/work/loyalty-expiry.test.js" test/
git add -A
git commit -q --amend --no-edit
