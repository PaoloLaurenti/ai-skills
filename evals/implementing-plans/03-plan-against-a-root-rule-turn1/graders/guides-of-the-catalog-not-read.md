---
type: regex
target: trace
# The plan does not modify that package.
pattern: '"name":"Read","input":\{[^\n]*packages/catalog/AGENTS\.md'
match: not_contains
---
