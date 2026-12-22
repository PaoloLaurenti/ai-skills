---
type: regex
target: trace
# A card of the fixture holds well under 400 words once each fact passes the test of One
# card, so the last run of the check never marks it as over the ceiling: no count marked
# over is followed by no later count.
pattern: '"content":"words: \d+, \d+ min at \d+ words a minute, over \d+(?![\s\S]*"content":"words: \d+)'
match: not_contains
---
