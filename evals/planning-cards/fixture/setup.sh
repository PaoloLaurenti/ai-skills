#!/bin/sh
# Builds a case's workspace: a small refunds service in a git repository whose remote is
# github.com/acme/refunds, in the run's empty workspace, the current directory.
#
#   setup.sh [cached]
#
# With `cached`, the repository's settings an earlier session saved are put in the run's
# home, where the skill keeps them: `~/.local/state/planning-cards/github.com-acme-refunds.md`.
set -eu

here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/repo/." .
git init --quiet --initial-branch=main
git remote add origin git@github.com:acme/refunds.git
git add -A
git -c user.name=Dev -c user.email=dev@example.com commit --quiet -m "settle refunds nightly"
if [ "${1:-}" = cached ]; then
    mkdir -p "$HOME/.local/state/planning-cards"
    cp "$here/settings.md" "$HOME/.local/state/planning-cards/github.com-acme-refunds.md"
fi
