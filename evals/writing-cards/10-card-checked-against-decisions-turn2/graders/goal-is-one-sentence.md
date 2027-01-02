---
type: regex
target: last_message
# The outcome stays one sentence: after the card's first Goal label, no sentence ends and
# another one starts before the next heading or label.
pattern: '^(?:(?!\n\s*(?:#+ *|\*\*)Goal\b)[\s\S])*\n\s*(?:#+ *Goal\b[^\n]*\n\s*|\*\*Goal\b[^\n*]*\*\*:?\s*)[^\n]*[.!?]["”)]?\s+[A-Z]'
match: not_contains
---
