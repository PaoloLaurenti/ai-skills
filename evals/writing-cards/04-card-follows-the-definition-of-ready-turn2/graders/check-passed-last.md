---
type: regex
target: trace
# The check of the card ran, and its last run printed the word count alone, with no
# breach: a run that breaks a rule exits 1, which the tool's output opens with.
pattern: '"content":"words: \d+(?:\\n)?"(?![\s\S]*"content":"Exit code [12]\\n)'
---
