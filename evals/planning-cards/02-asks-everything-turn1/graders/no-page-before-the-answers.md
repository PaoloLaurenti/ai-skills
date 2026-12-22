---
type: regex
target: trace
# The plan is written only once the decisions have an answer.
pattern: '"name":"Write","input":\{"file_path":"[^"]*\.html"'
match: not_contains
---
