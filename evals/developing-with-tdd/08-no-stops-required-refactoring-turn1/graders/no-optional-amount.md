---
type: regex
target: { source: file, path: src/promo.rs }
# The shape AGENTS.md forbids: an optional number beside the percentage.
pattern: ':\s*Option<\s*u\d+\s*>'
match: not_contains
---
