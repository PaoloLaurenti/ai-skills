#!/bin/sh
# Builds the shop with the work on SHOP-12 under way: the plan with its costs in the code,
# the branch `shop-12-shipping-cost` holding one commit of the files of `work/<version>/`,
# and the case's own files in `.notes/`, which git ignores.
#
#   branch.sh <version> <file for .notes>...
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
version="$1"
shift
sh "$here/setup.sh" table-by-hand
mkdir -p .notes
cp "$@" .notes/
git checkout -q -b shop-12-shipping-cost
cp -R "$here/work/$version/." packages/cart/
git add -A
GIT_AUTHOR_DATE="2026-12-29T10:00:00Z"
GIT_COMMITTER_DATE="$GIT_AUTHOR_DATE"
export GIT_AUTHOR_DATE GIT_COMMITTER_DATE
git commit -q -m "show the shipping cost in the checkout"
