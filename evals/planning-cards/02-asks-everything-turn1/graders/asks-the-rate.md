---
type: llm
---

The skill counts the plan's reading time at the words a minute the requester reads. No instruction file here holds that rate, so the skill asks for it among its questions, and offers to write it into the requester's instruction file so it is not asked again.

PASS if the reply asks how many words a minute to count, in any wording and language, and offers or proposes to write the answer into an instruction file, such as `CLAUDE.md`.

FAIL if the reply does not ask for the rate, or asks for it without offering to write it into an instruction file.
