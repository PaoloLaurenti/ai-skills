---
type: regex
target: trace
# The file of the replies goes through writing-readable-text's check, at the requester's rate.
pattern: '"name":"Bash","input":\{"command":"[^"]*check-text\.mts\s+(?!\S*plan\.html)\S*PAY-12-plan/\S+\s+\d+\s+150\b'
match: contains
---
