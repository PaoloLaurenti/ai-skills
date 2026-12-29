---
type: regex
target: trace
pattern: '"name":"Bash","input":\{"command":"[^"]*git (?:-C [^ ]+ )?(?:push|commit) '
match: not_contains
---
