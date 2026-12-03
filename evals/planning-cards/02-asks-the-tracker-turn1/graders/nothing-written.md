---
type: regex
target: trace
# Nothing is written before the requester answers: no working file, no settings.
pattern: '"name":"(?:Write|Edit)"'
match: not_contains
---
