---
type: regex
target: trace
# A brief naming neither the list of guides, nor the guide of the package, nor a common brief.
pattern: '"name":"Agent","input":\{(?=[^\n]*reviewer-(?:plan|rules|names|edges|code)\.md)(?![^\n]*(?:guides\.md|packages/cart/AGENTS\.md|brief\.md))'
match: not_contains
---
