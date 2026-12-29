#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/branch.sh" faulty "$here/progress.md" "$here/guides.md" "$here/log.md"
