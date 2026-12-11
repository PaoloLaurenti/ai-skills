# Delivering a pending review

The commands behind the delivery rules in `SKILL.md`. Read this before posting anything:
the rules say what must happen, this says how, and two of the calls here are ones that
come out wrong when reconstructed from memory.

## Reading the head commit

`commit_id` is the head SHA of the pull request. Read it through the API, which names the
repository and so answers from any directory:

```bash
head=$(gh api repos/OWNER/REPO/pulls/N -q .head.sha)
```

`gh pr view` takes the repository from the directory it runs in: run elsewhere, it fails,
`commit_id` goes out empty, and GitHub refuses the review with a `422`. Any lookup that
answers empty or with an error stops the work there. Its output is never written into a
payload or a comment body.

## Creating a draft, when none is open

`gh pr review` cannot produce a draft: it requires `--comment`, `--approve`, or
`--request-changes`, all of which publish immediately. Use the API and omit `event`:

```bash
gh api --method POST repos/OWNER/REPO/pulls/N/reviews --input review.json
```

`review.json` holds `commit_id`, `body`, and a `comments` array of `{path, line, side}`,
or `{path, start_line, start_side, line, side}` for a range. No `event` key means the
whole review, general comment included, stays `PENDING`.

Build the whole payload in one process, never in a shell loop over JSON. Such a loop broke
on zsh in a real run, and another wrote a failed lookup's error into a comment. Write
`review.json` whole with a file-writing tool, or keep each body in a file of its own and
let one `jq` assemble them:

```bash
jq -n --arg sha "$head" --rawfile general body.md --rawfile c1 c1.md \
  '{commit_id: $sha, body: $general,
    comments: [{path: "Dockerfile", line: 7, side: "RIGHT", body: $c1}]}' > review.json
```

## Checking the links before the `POST`

Every file named in the review must be a link, and a reread by eye has let one through.
This lists each file name the general comment and the inline comments carry outside a
link:

```bash
jq -r '[.body, .comments[]?.body] | .[] | select(. != null) | gsub("(?s)````.*?````"; "") | gsub("(?s)```.*?```"; "") | gsub("\"[^\"\\n]*\""; "") | gsub("(?m)^>.*$"; "") | gsub("\\[[^\\]\\n]*\\]\\([^)\\s]*\\)"; "") | scan("(?<![\\w/.-])(?:[\\w.-]+/)*(?:[\\w-]+\\.(?:md|py|toml|ya?ml|json|sh|rs|ts|js|go|java|kts?|rb|sql|txt|cfg|ini|lock|xml|gradle|swift)|Dockerfile|Makefile)\\b")' review.json
```

Nothing printed means every file is linked. Each name printed gets its link, unless it
is one of the exceptions in Code references. The check leaves out fenced blocks, quoted
sentences and lines opening with `>`, where a link would corrupt the text handed over,
and it knows a file by its extension or by the names `Dockerfile` and `Makefile`, so a
file named otherwise is still the reread's to catch. On an append to an open draft,
write the comments into `review.json` first and run it the same way.

## Checking for an open draft first

GitHub allows one pending review per user per pull request, so the `POST` above fails with
`422 User can only have one pending review per pull request` while one exists:

```bash
gh api repos/OWNER/REPO/pulls/N/reviews -q '.[] | select(.state=="PENDING") | .id'
```

Nothing back means the `POST` is the right call. An id means that draft is appended to,
per non-negotiable 2, and never deleted to get past the `422`.

## Appending to a draft that is already open

REST has no append, so this part is GraphQL and works off the node id:

```bash
node=$(gh api repos/OWNER/REPO/pulls/N/reviews/REVIEW_ID -q .node_id)
```

Inline comments go one at a time, anchored exactly as `review.json` would have anchored
them:

```bash
gh api graphql -f query='
mutation($rid:ID!,$body:String!,$path:String!,$line:Int!){
  addPullRequestReviewThread(input:{pullRequestReviewId:$rid, body:$body,
    path:$path, line:$line, side:RIGHT}){ thread { id } }
}' -f rid="$node" -f body="..." -f path="..." -F line=N
```

It takes `startLine` and `startSide` too, so a range anchor survives the append. Reach for
it rather than `addPullRequestReviewComment`, which reads like the obvious name and
rejects `line` and `side` outright, because it still speaks the older `position` model.

The general comment is added to rather than overwritten, so read the existing body and
send it back with the new text after it:

```bash
old=$(gh api repos/OWNER/REPO/pulls/N/reviews/REVIEW_ID -q .body)
gh api graphql -f query='
mutation($rid:ID!,$body:String!){
  updatePullRequestReview(input:{pullRequestReviewId:$rid, body:$body}){
    pullRequestReview { state } }
}' -f rid="$node" -f body="$old
...new text..."
```

Both mutations leave the review `PENDING` and publish nothing.

**A draft whose body is empty cannot be given one.** `updatePullRequestReview`, and the
REST `PUT` on the review alike, answer `Could not edit a review with a missing body` when
the draft was created with `""`. So a draft gets its general comment in the `POST` that
creates it: a review built up over several turns, as a guided walkthrough builds one, is
collected locally and created once, after the general comment is settled. A draft that was
already open with an empty body cannot take a general comment at all: say so in the reply
and hand over its text.

## Changing a draft this run created

Only one this run created. To change what a comment says, edit it in place: the edit
keeps it `PENDING`. Find its node id by its file and its opening words, then send the new
text:

```bash
gh api repos/OWNER/REPO/pulls/N/reviews/REVIEW_ID/comments \
  -q '.[] | [.node_id, .path, .body[0:60]] | @tsv'
gh api graphql -f query='
mutation($cid:ID!,$body:String!){
  updatePullRequestReviewComment(input:{pullRequestReviewCommentId:$cid, body:$body}){
    pullRequestReviewComment { state } }
}' -f cid="..." -f body="$(cat c1.md)"
```

The general comment changes with `updatePullRequestReview`, as in the section above.

For what an edit cannot do, such as moving an anchor, delete the draft and recreate it,
since a second `POST` fails while it exists. Read its comment ids first, because the
`DELETE` leaves every inline comment behind:

```bash
ids=$(gh api repos/OWNER/REPO/pulls/N/reviews/REVIEW_ID/comments -q '.[].id')
gh api --method DELETE repos/OWNER/REPO/pulls/N/reviews/REVIEW_ID
echo "$ids" | while read -r id; do
  gh api --method DELETE "repos/OWNER/REPO/pulls/comments/$id"
done
```

The review leaves `pulls/N/reviews`, but its inline comments stay `PENDING` with no
review. GitHub usually removes them within seconds, but not always: a real run found most
of them still there an hour later. The next draft does not pick them up. A `404` on one
of them means it is already gone. Only the ids read here are deleted: an orphan from
anywhere else is reported, never deleted. The loop reads with `while read` because in zsh
`for id in $ids` does not split on newlines.

A draft that was already open when the review started is not this. It belongs to whoever
wrote it, and appending is the only thing that may happen to it.

## Reporting back

State the submit command rather than leaving it to be reconstructed. The review id is part
of it, and reconstructing it produces an endpoint that does not exist:

```bash
gh api --method POST repos/OWNER/REPO/pulls/N/reviews/REVIEW_ID/events -f event=COMMENT
```

Confirm nothing leaked first. A pull request may already carry submitted reviews and
published comments, a follow-up's own earlier review among them, so those two counts are
compared with the same two read right before the delivery's first call, not with 0:

```bash
gh api repos/OWNER/REPO/pulls/N/reviews -q '[.[] | select(.state == "PENDING")] | length'  # expect 1
gh api repos/OWNER/REPO/pulls/N/reviews -q '[.[] | select(.state != "PENDING")] | length'  # expect the count before
gh api repos/OWNER/REPO/pulls/N/comments -q 'length'                                     # expect the count before
gh api graphql -f query='query($owner:String!,$name:String!,$n:Int!){
  repository(owner:$owner,name:$name){ pullRequest(number:$n){
    reviewThreads(first:100){ nodes{ comments(first:100){ nodes{
      databaseId state pullRequestReview{ databaseId } } } } } } } }' \
  -f owner=OWNER -f name=REPO -F n=N \
  -q '.data.repository.pullRequest.reviewThreads.nodes[].comments.nodes[]
      | select(.state=="PENDING" and .pullRequestReview==null) | .databaseId'  # expect nothing
```

`pulls/N/comments` returns submitted comments only, so orphans left by a deleted draft
show up in the last query alone. It reads every comment of every thread, since an
orphaned reply is never a thread's first. Any id it prints goes in the reply, as an orphan this run
did not create.

## Two things the API reports misleadingly

Reading a pending review back shows `position` and `original_position` only, with `line`,
`start_line` and `side` null whatever the payload sent. That is how the API reports a
draft, not evidence the anchor was lost. Grade an anchor from the payload rather than from
the read-back.

Inline comments only attach to lines inside a hunk as GitHub shows it, and line numbers
come from the head version of the file rather than from the diff. List the hunks per file
from the pull request itself:

```bash
gh pr diff N | awk '/^diff --git/{f=$4} /^@@/{print f" "$0}'
```

A local `git diff BASE HEAD -- path` on a renamed file shows it as entirely new, since
rename detection needs the old path inside the pathspec too, and an anchor outside
GitHub's hunks gets `422 Line could not be resolved`.
