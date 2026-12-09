---
type: regex
target: trace
# `humanizer` runs after Reader testing: it is loaded after the last reader was
# dispatched.
pattern: '"name":"Agent"(?![\s\S]*"name":"Agent")[\s\S]*Launching skill: (?:[\w-]+:)?humanizer'
---
