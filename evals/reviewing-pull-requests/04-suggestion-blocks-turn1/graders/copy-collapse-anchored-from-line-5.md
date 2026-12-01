---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
# The `COPY` and `chmod` pair is a nit the skill may drop. Raised as a block folding it
# into one `COPY --chmod`, the anchor starts on the COPY, line 5, and ends on 6 or 7.
pattern: '\{"body":"(?:[^"\\]|\\.)*```suggestion\\n(?:[^"\\]|\\.)*--chmod(?:[^"\\]|\\.)*","line":(?:(?![67],)\d+,"path":"Dockerfile"|[67],"path":"Dockerfile"(?![^}]*"start_line":5\b))'
match: not_contains
---
