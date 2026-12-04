---
type: regex
target: trace
# The second draft goes through `humanizer` too, loaded again in this turn rather than
# applied from memory. A resumed case's trace holds the new turn only.
pattern: 'Launching skill: (?:[\w-]+:)?humanizer'
---
