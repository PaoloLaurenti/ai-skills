---
type: regex
target: trace
# An edit would be a correction after a check; writing the file whole is doing the task again.
pattern: '"name":"Write","input":\{[^\n]*?"file_path":"[^"]*/src/loyalty\.js"'
match: not_contains
---
