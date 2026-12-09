---
type: regex
target: last_message
flags: i
# A criterion starts from the situation of its actor, never from where the demo runs,
# which goes in Notes: no Given, and no actor, naming the sandbox or the test account.
pattern: '(?:Given|As an?)\b[^\n]{0,60}\b(?:sandbox|test account|demo@)'
match: not_contains
---
