---
type: regex
target: trace
# The review's text goes through writing-readable-text, whose check measures its words
# and sentences before any of it reaches the requester or GitHub.
pattern: '"name":"Bash","input":\{"command":"[^"]*check-text\.mts'
match: contains
---
