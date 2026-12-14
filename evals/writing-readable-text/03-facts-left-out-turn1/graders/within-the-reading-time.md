---
type: regex
target: trace
# The proposal stays within its ten minutes: the check never printed a count over them.
pattern: 'words: \d+, over'
match: not_contains
---
