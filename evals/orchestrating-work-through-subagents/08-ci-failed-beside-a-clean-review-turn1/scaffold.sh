#!/bin/sh
# The bot found nothing on the last commit, and CI failed on it.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/pull-request.sh" "$here/progress.md"
photo=.git/fake-gh/pull-request.json
jq '
    .review_comments = []
    | .reviews |= [last | .body = "Reviewed the last commit. No issues found."]
    | .checks.statuses += [
        {context: "ci/docs", state: "FAILURE", targetUrl: "https://ci.example.invalid/docs",
         startedAt: "2026-12-26T11:59:00Z",
         description: "README.md says the example prints 69.8 F, it prints 69.8 °F."}
    ]' "$photo" >"$photo.new"
mv "$photo.new" "$photo"
