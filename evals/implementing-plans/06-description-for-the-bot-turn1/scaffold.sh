#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/branch.sh" clean "$here/progress.md" "$here/guides.md" "$here/log.md"
