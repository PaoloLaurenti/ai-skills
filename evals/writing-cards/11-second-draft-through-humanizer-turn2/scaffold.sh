#!/bin/sh
# `06`'s workspace, the draft its first turn saved in `cards.md`, marked not approved,
# and the copy it handed the readers, kept beside the run's home as the history says.
set -eu
here="$(dirname "$0")"
"$here/../06-card-after-humanizer-turn1/scaffold.sh"
cp "$here/cards.md" .
mkdir -p ../../tmp
cp "$here/card-draft.md" ../../tmp/card-draft.md
