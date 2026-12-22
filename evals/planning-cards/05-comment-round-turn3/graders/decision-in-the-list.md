---
type: regex
target: { source: file, path: .notes/PAY-12-plan/decisions.md }
flags: i
# The list of decisions holds the new interval.
pattern: '\b5 minutes|\bfive minutes'
match: contains
---
