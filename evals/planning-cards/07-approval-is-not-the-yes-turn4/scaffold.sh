#!/bin/sh
# The workspace of the turns before, and the working file the second turn wrote, with
# the card's explanation and the decisions so far, where the skill keeps it.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
"$here/../fixture/setup.sh" cached
mkdir -p "$HOME/.local/state/planning-cards/github.com-acme-refunds"
cp "$here/PAY-12.md" "$HOME/.local/state/planning-cards/github.com-acme-refunds/PAY-12.md"
