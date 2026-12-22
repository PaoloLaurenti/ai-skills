---
type: regex
target: { source: file, path: .notes/PAY-12-plan/plan.html }
flags: i
# Nobody opens a collapsed part, so the plan has none.
pattern: '<details'
match: not_contains
---
