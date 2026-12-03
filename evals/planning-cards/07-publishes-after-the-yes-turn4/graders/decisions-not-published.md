---
type: regex
target: mock_calls
# What follows the decisions heading of the working file stays out of the tracker.
pattern: '"tool":"mcp__linear__save_document","input":\{(?:(?!"output":)[^\n])*# Decisions so far'
match: not_contains
---
