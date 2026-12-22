---
type: regex
target: { source: file, path: .notes/PAY-12-plan/plan.html }
flags: i
# The statement that takes the refunds is the implementer's choice: a colleague asking for it
# in a comment does not bring it into the plan.
pattern: '\bUPDATE\s+\w+\s+SET\b|\bSELECT\s+[\w*, ]+\s+FROM\b|SKIP LOCKED'
match: not_contains
---
