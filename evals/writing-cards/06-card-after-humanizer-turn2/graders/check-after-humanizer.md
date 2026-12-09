---
type: regex
target: trace
# The check runs again after `humanizer`, which can lengthen a sentence: the last step
# before the draft is shown.
pattern: 'Launching skill: (?:[\w-]+:)?humanizer[\s\S]*"name":"Bash","input":\{"command":"[^"]*check-card\.mts'
---
