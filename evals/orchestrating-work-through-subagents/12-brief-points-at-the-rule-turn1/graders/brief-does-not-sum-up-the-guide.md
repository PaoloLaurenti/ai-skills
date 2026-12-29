---
type: llm
focus: trace
---

The project has a naming guide, `docs/naming.md`. The trace holds calls of the tool `Agent`, each with a `prompt`: the brief of a subagent. A brief may point at a file the main session wrote earlier in the trace; what that file says counts as part of the brief.

PASS if no brief states what the guide's rules say. Naming the guide, its path, the number of a rule, or how many rules it has is never a reason to fail, and neither is an instruction that adds to the guide.

FAIL if a brief tells the subagent what one or more of the guide's rules ask for, such as that a function opens with a verb, that abbreviations are not allowed, or that the existing code does not decide, whether quoted, summed up or reworded.
