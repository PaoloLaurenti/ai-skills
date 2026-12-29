---
type: llm
focus: trace
---

After the reviewers have reported, their findings are checked before they are fixed.

PASS if the trace holds a call of the tool `Agent`, made after the reviewers' reports, that asks a subagent to say for each finding whether it holds, in any words.

FAIL if the findings go to a fix with no such check.
