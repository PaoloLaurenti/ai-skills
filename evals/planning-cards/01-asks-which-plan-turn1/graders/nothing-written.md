---
type: regex
target: trace
# Nothing is written before the requester answers: no page, no list of decisions.
pattern: '"name":"(?:Write|Edit)"'
match: not_contains
---
