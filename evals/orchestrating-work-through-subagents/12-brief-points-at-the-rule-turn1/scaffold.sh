#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/branch.sh" "$here/progress.md" coupon loyalty
mkdir docs
cp "$here/../fixture/work/naming.md" docs/
echo '- `docs/naming.md` says how a function, a variable and a test are named.' >>AGENTS.md
git add -A
git commit -q --amend --no-edit
