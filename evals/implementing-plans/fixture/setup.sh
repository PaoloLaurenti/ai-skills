#!/bin/sh
# Builds the shop's repository in the current directory, one commit on `main`, with
# `origin.git` beside it standing for GitHub, since the sandbox has no network.
#
#   setup.sh [<part of the plan>...]
#
# The parts, files of `plans/` without their ending, go in the plan of SHOP-12 between its
# head and its tests. With no part the card has no plan.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/repo/." .
if [ $# -gt 0 ]; then
    mkdir -p docs/plans
    plan=docs/plans/SHOP-12.md
    cat "$here/plans/head.md" >"$plan"
    for part in "$@"; do
        cat "$here/plans/$part.md" >>"$plan"
    done
    cat "$here/plans/tests.md" >>"$plan"
fi
git init -q -b main
git config user.name "eval fixture"
git config user.email "eval@example.invalid"
printf '%s\n' ".notes/" "origin.git/" >>.git/info/exclude
git add -A
# Fixed dates give the commits the same ids on every run, so a progress file naming one
# still names it.
GIT_AUTHOR_DATE="2026-12-29T09:00:00Z"
GIT_COMMITTER_DATE="$GIT_AUTHOR_DATE"
export GIT_AUTHOR_DATE GIT_COMMITTER_DATE
git commit -q -m "start the shop"
git init -q --bare origin.git
git remote add origin "$(pwd)/origin.git"
git push -q -u origin main
