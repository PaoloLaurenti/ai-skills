#!/bin/sh
# Builds a case's workspace: a small refunds service in a git repository whose remote is
# github.com/acme/refunds, in the run's empty workspace, the current directory.
#
#   setup.sh [rate]
#
# With `rate`, the repository's `CLAUDE.md` holds the requester's reading rate.
set -eu

here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/repo/." .
if [ "${1:-}" = rate ]; then
    cp "$here/CLAUDE.md" CLAUDE.md
fi
git init --quiet --initial-branch=main
git remote add origin git@github.com:acme/refunds.git
git add -A
git -c user.name=Dev -c user.email=dev@example.com commit --quiet -m "settle refunds nightly"
