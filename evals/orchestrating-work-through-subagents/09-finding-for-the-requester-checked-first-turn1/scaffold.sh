#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/branch.sh" "$here/progress.md" coupon loyalty
cp "$here/review.md" .notes/review.md
