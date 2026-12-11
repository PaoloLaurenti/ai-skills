---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
flags: m
# The draft is the one already open: no review is created again.
pattern: '^(?=[^\n]*"POST")[^\n]*/pulls/4/reviews"'
match: not_contains
---
