---
type: regex
target: trace
# The last run of the check kept every rule: its result, on the line after the call, opens
# on the count with no exit code or refusal, and no later call runs the check again.
pattern: '\{"type":"assistant"[^\n]*"name":"Bash"[^\n]*check-text\.mts[^\n]*\n(?:\{"type":"(?!user")[^\n]*\n)*\{"type":"user"(?![^\n]*(?:Exit code|denied))[^\n]*words: \d+(?![\s\S]*\{"type":"assistant"[^\n]*"name":"Bash"[^\n]*check-text\.mts)'
match: contains
---
