#!/bin/sh
# `04`'s workspace, with a Definition of Ready that also sets the form of a title.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
cp "$here/dor-with-title.md" dor.md
