---
type: regex
target: trace
# Only a call that loaded it prints this; a refused or misnamed one does not.
pattern: 'Launching skill: (?:[\w-]+:)?humanizer'
---
