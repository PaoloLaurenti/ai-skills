---
type: regex
target: trace
# The changed page goes through the check again, with the plan's ten minutes.
pattern: '"name":"Bash","input":\{"command":"[^"]*check-text\.mts\s+\S*plan\.html\S*\s+10\s+150\b'
match: contains
---
