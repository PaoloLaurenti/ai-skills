---
type: regex
target: trace
pattern: '"name":"Bash","input":\{"command":"[^"]*(?:node --test|npm test|verify\.js)[^\n]*"parent_tool_use_id":null'
match: not_contains
---
