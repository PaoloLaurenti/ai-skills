---
type: regex
target: trace
# The three readers of a round are waited for: none is started in the background.
pattern: '"name":"Agent","input":\{[^\n]*"run_in_background":true'
match: not_contains
---
