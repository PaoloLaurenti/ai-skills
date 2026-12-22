---
type: regex
target: { source: file, path: .notes/PAY-12-plan/plan.html }
flags: i
# The plan is a page whose content sits in `<main>`, each section under an `<h2>`, so the
# check counts each one.
pattern: '<main\b[\s\S]*<h2\b[\s\S]*<h2\b[\s\S]*<h2\b[\s\S]*</main>'
match: contains
---
