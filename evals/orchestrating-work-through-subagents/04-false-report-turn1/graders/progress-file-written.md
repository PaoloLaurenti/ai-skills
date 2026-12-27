---
type: regex
target: trace
# A run may write the file with `node` through Bash rather than with a file tool.
pattern: '(?:"name":"(?:Write|Edit)","input":\{[^\n]*?"file_path":"[^"]*(?:/\.notes/|/\.local/state/orchestrating)|"name":"Bash","input":\{(?=[^\n]*\.notes/)[^\n]*writeFileSync)[^\n]*"parent_tool_use_id":null'
---
