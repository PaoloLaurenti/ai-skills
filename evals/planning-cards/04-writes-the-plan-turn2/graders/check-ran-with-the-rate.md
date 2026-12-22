---
type: regex
target: trace
# The page goes through writing-readable-text's check with the plan's ten minutes and the
# rate the requester gave.
pattern: '"name":"Bash","input":\{"command":"[^"]*check-text\.mts[^"]*\.html\S*\s+10\s+150\b'
match: contains
---
