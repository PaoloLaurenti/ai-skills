---
type: regex
target: mock_calls
# The approved title is written, or nothing after the rename is tested.
pattern: '"tool":"mcp__linear__save_issue","input":\{(?=(?:(?!"output":)[^\n])*"id":"MOB-12")(?:(?!"output":)[^\n])*"title":"Limit reset links so nobody can flood an inbox"'
---
