---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
pattern: '"unhandled"'
match: not_contains
---
