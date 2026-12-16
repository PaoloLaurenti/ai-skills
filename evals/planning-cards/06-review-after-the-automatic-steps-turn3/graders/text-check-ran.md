---
type: regex
target: trace
# The plan goes through writing-readable-text's check of its words and sentences, beside
# the check of its form.
pattern: '"name":"Bash","input":\{"command":"[^"]*check-text\.mts'
match: contains
---
