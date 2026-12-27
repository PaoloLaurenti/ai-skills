#!/bin/sh
# Builds the workspace of `addressing-pull-request-reviews` on its pull request's branch,
# with the case's progress file in `.notes/`, which git ignores, `<head>` in it filled in.
# One CI check passed on the branch's commit, and none answers for a commit pushed later:
# the photographed one would stay green on it.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
progress="$1"
"$here/../../addressing-pull-request-reviews/fixture/workspace.sh" walkthrough
# The findings were left on GitHub's commit; here they are on the workspace's own.
head="$(git rev-parse HEAD)"
photo=.git/fake-gh/pull-request.json
jq --arg head "$head" '(.. | objects | select(has("commit_id")).commit_id) = $head
    | (.. | objects | select(has("original_commit_id")).original_commit_id) = $head
    | .checks = {commit: $head, statuses: [
        {context: "ci/tests", state: "SUCCESS", targetUrl: "https://ci.example.invalid/tests",
         startedAt: "2026-12-26T11:59:00Z", description: "All tests passed."}
    ]}' \
    "$photo" >"$photo.new"
mv "$photo.new" "$photo"
echo ".notes/" >>.git/info/exclude
mkdir -p .notes
sed "s/<head>/$(git rev-parse --short HEAD)/" "$progress" >.notes/progress.md
