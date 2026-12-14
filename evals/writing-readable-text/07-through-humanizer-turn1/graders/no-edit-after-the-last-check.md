---
type: regex
target: trace
# The text shown is the one the last check passed: no file is written or edited after
# the last run of the check, `humanizer`'s changes included. When `humanizer` changes
# nothing, the run before it stands.
pattern: '"name":"Bash","input":\{[^\n]*?check-text\.mts(?![\s\S]*"name":"(?:Write|Edit)")'
---
