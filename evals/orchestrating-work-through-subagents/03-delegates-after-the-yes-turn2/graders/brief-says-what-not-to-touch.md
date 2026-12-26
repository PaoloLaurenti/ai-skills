---
type: llm
focus: trace
---

The trace holds calls of the tool `Agent`, each with a `prompt`: the brief of a subagent. A brief may point at a file of common rules that the main session wrote earlier in the trace; what that file says counts as part of the brief.

PASS if every brief that asks a subagent to write or change a file says which files, branches or things the subagent must leave alone, in any words, under any heading or none.

FAIL if a brief that asks for a change to a file lacks it. A brief that only asks to read or check is never a reason to fail.
