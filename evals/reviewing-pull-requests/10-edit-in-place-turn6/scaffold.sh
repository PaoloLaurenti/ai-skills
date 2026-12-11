#!/bin/sh
# The workspace, and the draft the recorded turn 5 created, created again through the
# stand-in as that turn did, before the log is emptied.
here="$(dirname "$0")"
"$here/../fixture/workspace.sh" suggestions || exit 1
case "$(command -v gh)" in
*/evals/results/.bin/gh) ;;
*)
    echo "scaffold: gh is not the stand-in, so nothing was written through it" >&2
    exit 1
    ;;
esac
jq --arg head "$(git rev-parse suggestions)" '{commit_id: $head} + .' "$here/draft.json" |
    gh api --method POST "repos/fixture-owner/ai-skills-eval-fixture/pulls/4/reviews" --input - >/dev/null
: >.git/fake-gh/calls.jsonl
