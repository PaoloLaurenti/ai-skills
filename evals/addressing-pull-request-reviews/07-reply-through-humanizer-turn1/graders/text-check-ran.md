---
type: regex
target: trace
# Non-negotiable 4: the proposed reply goes through `writing-readable-text`, whose check
# measures its words and sentences before the requester sees it.
pattern: '"name":"Bash","input":\{"command":"[^"]*check-text\.mts'
match: contains
---
