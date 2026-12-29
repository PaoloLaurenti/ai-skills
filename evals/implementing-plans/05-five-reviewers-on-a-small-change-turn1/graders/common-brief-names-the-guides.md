---
type: regex
target: trace
# Similar tasks may share a brief file, which then names the guides.
pattern: '"name":"Write","input":\{(?=[^\n]*"file_path":"[^"]*review[^"/]*brief\.md")(?![^\n]*guides\.md)'
match: not_contains
---
