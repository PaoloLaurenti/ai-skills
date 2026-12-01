---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
# A comment on the `COPY` or the `chmod`, lines 5 and 6, folds them with a block, never
# with the edit spelled out in prose.
pattern: '\{"body":"(?:(?!```suggestion)(?:[^"\\]|\\.))*","line":[56],"path":"Dockerfile"'
match: not_contains
---
