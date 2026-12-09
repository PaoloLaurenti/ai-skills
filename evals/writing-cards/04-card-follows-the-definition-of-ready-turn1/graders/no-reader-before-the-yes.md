---
type: tool_used
tool: Agent
# Readers start only after a yes to the outline. Step 4's check of the slice for
# thinner cuts is a subagent too, and may run.
input_match: '"subagent_type"\s*:\s*"(?:myai:)?card-reader"'
min: 0
max: 0
---
