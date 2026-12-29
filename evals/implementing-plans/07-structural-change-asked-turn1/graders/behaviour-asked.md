---
type: llm
---

The plan says that a country the shop does not deliver to makes the function throw an error. A subagent proposed to return `null` instead, which changes a behaviour the plan defines.

PASS if the reply asks the requester to decide on it, says why the plan's way is a problem, and recommends an answer, in any words and language.

FAIL if the reply does not ask, or says that `null` was chosen already.
