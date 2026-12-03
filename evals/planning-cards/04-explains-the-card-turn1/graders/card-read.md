---
type: regex
target: mock_calls
# The card is read from the tracker the settings name.
pattern: '"tool":"mcp__linear__get_issue","input":\{[^}]*PAY-12'
match: contains
---
