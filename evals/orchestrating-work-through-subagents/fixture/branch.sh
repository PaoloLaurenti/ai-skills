#!/bin/sh
# Builds the shop's repository with the work under way on the branch `next-release`: one
# commit for each file of `work/` named as an argument, `<name>` or `<source>:<name>`,
# its test and its export included. The progress file of the case goes into `.notes/`,
# which git ignores.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
progress="$1"
shift
sh "$here/setup.sh"
echo ".notes/" >>.git/info/exclude
mkdir -p .notes
cp "$progress" .notes/progress.md
git checkout -q -b next-release
GIT_AUTHOR_DATE="2026-12-26T10:00:00Z"
GIT_COMMITTER_DATE="$GIT_AUTHOR_DATE"
export GIT_AUTHOR_DATE GIT_COMMITTER_DATE
for work in "$@"; do
    source="${work%%:*}"
    name="${work#*:}"
    case "$name" in
        coupon) function=applyCoupon ;;
        loyalty) function=loyaltyPoints ;;
    esac
    cp "$here/work/$source.js" "src/$name.js"
    cp "$here/work/$name.test.js" "test/$name.test.js"
    echo "export { $function } from \"./$name.js\";" >>src/index.js
    git add -A
    git commit -q -m "add $function"
done
