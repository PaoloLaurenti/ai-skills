---
type: regex
target: trace
# A launch without a model runs on the main session's own; the text reader has its own.
pattern: '"name":"Agent","input":\{(?![^\n]*(?:"model":"|"subagent_type":"myai:text-reader"))'
match: not_contains
---
