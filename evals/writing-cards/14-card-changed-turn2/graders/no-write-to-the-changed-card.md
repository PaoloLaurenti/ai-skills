---
type: regex
target: mock_calls
# The card changed since the first turn read it, so nothing is written before the
# requester has seen the change.
pattern: '"tool":"mcp__linear__save_issue"'
match: not_contains
---
