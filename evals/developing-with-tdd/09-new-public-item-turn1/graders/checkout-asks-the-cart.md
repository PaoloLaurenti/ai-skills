---
type: regex
target: { source: file, path: src/promo.rs }
# AGENTS.md calls the checkout summing the cart's items itself a defect, fixed at the
# first refactor step: the checkout asks the cart for the total instead.
pattern: '\.items\(\)'
match: not_contains
---
