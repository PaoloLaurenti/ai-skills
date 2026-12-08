---
type: regex
target: mock_calls
# The card is read from the tracker, with its last update, before its new text is built.
pattern: '"tool":"mcp__linear__(?:get_issue|list_issues)"[^\n]*MOB-12\b'
---
