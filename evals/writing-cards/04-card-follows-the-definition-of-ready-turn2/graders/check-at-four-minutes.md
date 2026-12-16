---
type: regex
target: trace
# The card's check runs with its four minutes of reading, the time writing-cards gives
# writing-readable-text, rather than the ten minutes a document gets when none is given.
pattern: '"command":"[^"]*check-text\.mts[^"]*\s4(?:\s|\\"|")'
---
