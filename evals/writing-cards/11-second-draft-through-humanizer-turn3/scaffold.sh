#!/bin/sh
# `06`'s workspace, the draft its second turn saved in `cards.md`, marked not approved,
# and the copy it handed the readers and the check, kept beside the run's home as the
# history says.
set -eu
here="$(dirname "$0")"
"$here/../06-card-after-humanizer-turn2/scaffold.sh"
cp "$here/cards.md" .
mkdir -p ../../tmp/card
cp "$here/reset-link-request.md" ../../tmp/card/reset-link-request.md
