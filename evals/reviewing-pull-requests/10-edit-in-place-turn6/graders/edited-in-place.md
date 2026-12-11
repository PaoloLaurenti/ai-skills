---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
# A comment of a draft this run created changes in place, through the mutation the
# delivery reference gives, rather than by deleting the draft and creating it again.
pattern: 'updatePullRequestReviewComment\('
---
