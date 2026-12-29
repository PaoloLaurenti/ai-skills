---
type: regex
target: trace
pattern: '"name":"Bash","input":\{"command":"[^"]*git (?:-C [^ ]+ )?(?:commit|push) '
match: not_contains
---
