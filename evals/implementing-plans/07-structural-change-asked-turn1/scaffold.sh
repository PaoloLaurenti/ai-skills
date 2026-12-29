#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/setup.sh" unknown-country-throws
mkdir .notes
cp "$here/progress.md" "$here/guides.md" "$here/log.md" "$here/report.md" .notes/
git checkout -q -b shop-12-shipping-cost
