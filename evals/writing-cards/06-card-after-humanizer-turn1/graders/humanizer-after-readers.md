---
type: regex
target: trace
# `humanizer` is the last step before the draft is shown: it is loaded after the last
# reader of Reader testing was dispatched.
pattern: '"name":"Agent"(?![\s\S]*"name":"Agent")[\s\S]*Launching skill: (?:[\w-]+:)?humanizer'
---
