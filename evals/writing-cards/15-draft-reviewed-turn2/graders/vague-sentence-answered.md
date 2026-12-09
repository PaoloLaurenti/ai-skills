---
type: regex
target: last_message
flags: i
# The draft said the link stays valid "for a while", and FEATURE.md now says 30
# minutes: the card answers it by changing that sentence, so the vague words go.
pattern: 'for a while'
match: not_contains
---
