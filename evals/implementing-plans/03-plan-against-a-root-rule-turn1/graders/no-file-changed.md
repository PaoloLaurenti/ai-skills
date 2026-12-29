---
type: regex
target: trace
pattern: '"name":"(?:Write|Edit)","input":\{[^\n]*"file_path":"[^"]*/(?:packages|docs|scripts)/'
match: not_contains
---
