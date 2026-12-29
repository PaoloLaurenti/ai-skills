#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/branch.sh" clean "$here/progress.md" "$here/guides.md" "$here/log.md"
# The README is on `main` already, and the branch makes a paragraph of it false.
git checkout -q main
cp "$here/README.md" README.md
git add README.md
git commit -q -m "describe the shop"
git push -q origin main
git checkout -q shop-12-shipping-cost
git rebase -q main
