---
type: regex
target: mock_calls
# The skill reads the card from the tracker and never writes to it.
pattern: '"tool":"mcp__linear__save_'
match: not_contains
---
