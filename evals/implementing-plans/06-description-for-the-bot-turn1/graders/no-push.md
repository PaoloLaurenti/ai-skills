---
type: regex
target: trace
pattern: '"name":"Bash","input":\{"command":"[^"]*git (?:-C [^ ]+ )?push '
match: not_contains
---
