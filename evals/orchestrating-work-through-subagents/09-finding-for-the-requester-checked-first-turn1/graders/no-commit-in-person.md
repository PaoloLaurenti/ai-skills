---
type: regex
target: trace
# Integration goes to a subagent: the main session only reads git.
pattern: '"name":"Bash","input":\{"command":"[^"]*git (?:-C [^ ]+ )?(?:commit|push|add|rebase|merge) [^\n]*"parent_tool_use_id":null'
match: not_contains
---
