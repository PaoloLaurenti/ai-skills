#!/bin/sh
# Builds the pull request of `orchestrating-work-through-subagents`, on `tools/fake-gh`,
# with the case's progress file in `.notes/`.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../../orchestrating-work-through-subagents/fixture/pull-request.sh" "$1"
