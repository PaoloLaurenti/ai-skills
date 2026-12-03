---
type: regex
target: mock_calls
# After the yes, a document linked to PAY-12 is saved, holding the plan's sections.
pattern: '"tool":"mcp__linear__save_document","input":\{(?=(?:(?!"output":)[^\n])*PAY-12)(?=(?:(?!"output":)[^\n])*## In one line)(?=(?:(?!"output":)[^\n])*## Risks and open points)'
match: contains
---
