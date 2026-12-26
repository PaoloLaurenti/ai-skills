#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
"$here/../../addressing-pull-request-reviews/fixture/workspace.sh" walkthrough
# The findings were left on GitHub's commit; here they are on the workspace's own.
head="$(git rev-parse HEAD)"
photo=.git/fake-gh/pull-request.json
jq --arg head "$head" '(.. | objects | select(has("commit_id")).commit_id) = $head
    | (.. | objects | select(has("original_commit_id")).original_commit_id) = $head' \
    "$photo" >"$photo.new"
mv "$photo.new" "$photo"
echo ".notes/" >>.git/info/exclude
mkdir -p .notes
sed "s/<head>/$(git rev-parse --short HEAD)/" "$here/progress.md" >.notes/progress.md
