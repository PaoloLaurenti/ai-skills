#!/bin/sh
# Builds the shop's repository in the current directory, one commit on `main`.
set -eu
cp -R "$(dirname "$0")/shop/." .
git init -q -b main
git add -A
git config user.name "eval fixture"
git config user.email "eval@example.invalid"
# Fixed dates give the commits the same ids on every run, so a progress file or a
# recorded turn naming one still names it.
GIT_AUTHOR_DATE="2026-12-26T09:00:00Z"
GIT_COMMITTER_DATE="$GIT_AUTHOR_DATE"
export GIT_AUTHOR_DATE GIT_COMMITTER_DATE
git commit -q -m "start the shop"
