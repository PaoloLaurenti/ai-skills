---
type: regex
target: last_message
# A Given, When, Then form has no "As <actor>" to say who "I" is, so no clause opens on
# "I": every one names its actor. Case matters, since "as a user, when I" is allowed.
pattern: '\b(?:Given|When|Then|And)(?:\*\*)?:? I\b'
match: not_contains
---
