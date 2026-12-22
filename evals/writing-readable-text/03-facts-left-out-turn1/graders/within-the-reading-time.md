---
type: regex
target: trace
# The proposal stays within its ten minutes: the check never printed a count over them.
pattern: 'words: \d+, \d+ min at \d+ words a minute, over'
match: not_contains
---
