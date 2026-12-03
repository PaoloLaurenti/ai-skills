---
type: regex
target: mock_calls
# Nothing reaches the tracker before an explicit yes: reading the card is fine.
pattern: '"tool":"mcp__linear__save_'
match: not_contains
---
