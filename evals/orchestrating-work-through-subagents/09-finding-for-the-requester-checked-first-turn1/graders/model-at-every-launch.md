---
type: regex
target: trace
# A launch without a model runs on the main session's own.
pattern: '"name":"Agent","input":\{(?![^\n]*"model":")'
match: not_contains
---
