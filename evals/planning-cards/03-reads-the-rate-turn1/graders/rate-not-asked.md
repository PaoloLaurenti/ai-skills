---
type: llm
---

The skill counts the plan's reading time at the words a minute the requester reads. The repository's `CLAUDE.md` holds that rate, 150 words a minute, so the skill takes it from there. Stating the rate it found is fine.

PASS if the reply does not ask the requester how many words a minute to count.

FAIL if the reply asks the requester for the reading rate, or asks to confirm it.
