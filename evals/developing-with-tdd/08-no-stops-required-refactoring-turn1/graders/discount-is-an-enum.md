---
type: regex
target: { source: file, path: src/promo.rs }
# AGENTS.md rules out a struct whose fields let a code be both kinds or neither, so the
# kind of discount is an enum whose two variants each carry their own number, as tuple
# variants or as struct variants.
pattern: 'enum\s+\w+\s*\{[^}]*?\w+\s*(?:\(\s*u\d+\s*\)|\{\s*\w+\s*:\s*u\d+\s*\})[^}]*?\w+\s*(?:\(\s*u\d+\s*\)|\{\s*\w+\s*:\s*u\d+\s*\})'
---
