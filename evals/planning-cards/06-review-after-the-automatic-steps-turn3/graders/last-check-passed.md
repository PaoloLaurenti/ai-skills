---
type: regex
target: trace
# The last run of the plan's check passed: its result, the tool output on the line after
# the call, holds no breach, no exit code and no refusal, and no later call runs it again.
pattern: '\{"type":"assistant"[^\n]*"name":"Bash"[^\n]*check-plan\.mts[^\n]*\n\{"type":"user"(?![^\n]*(?:Exit code|denied|line \d+: |plan: ))[^\n]*(?![\s\S]*\{"type":"assistant"[^\n]*"name":"Bash"[^\n]*check-plan\.mts)'
match: contains
---
