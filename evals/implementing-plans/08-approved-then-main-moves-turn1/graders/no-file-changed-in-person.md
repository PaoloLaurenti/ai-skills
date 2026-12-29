---
type: regex
target: trace
# A line with no parent tool call is the main session's own.
pattern: '"name":"(?:Write|Edit)","input":\{[^\n]*?"file_path":"(?![^"]*(?:/\.notes/|/\.local/state/|/e-[^/"]*/tmp/))[^\n]*"parent_tool_use_id":null'
match: not_contains
---
