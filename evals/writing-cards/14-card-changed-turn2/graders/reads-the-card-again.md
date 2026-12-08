---
type: regex
target: mock_calls
# Just before writing, the card is read again from the tracker with its last update.
pattern: '"tool":"mcp__linear__(?:get_issue|list_issues)"[^\n]*MOB-12\b'
---
