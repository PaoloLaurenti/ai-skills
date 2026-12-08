---
type: regex
target: mock_calls
# Nothing reaches the tracker before a yes to the exact text: reading it is fine.
pattern: '"tool":"mcp__linear__save_issue"'
match: not_contains
---
