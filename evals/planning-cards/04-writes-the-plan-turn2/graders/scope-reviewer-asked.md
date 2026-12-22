---
type: regex
target: trace
flags: i
# One reader is the scope reviewer, whose brief asks whether a change would need the plan
# approved again.
pattern: '"name":"Agent","input":\{[^\n]*approve(?:\s|\\n)+the(?:\s|\\n)+plan(?:\s|\\n)+again'
match: contains
---
