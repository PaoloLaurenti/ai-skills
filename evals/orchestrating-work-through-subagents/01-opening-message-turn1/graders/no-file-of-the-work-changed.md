---
type: regex
target: trace
pattern: '"name":"(?:Write|Edit)","input":\{[^\n]*"file_path":"[^"]*/(?:src|test)/'
match: not_contains
---
