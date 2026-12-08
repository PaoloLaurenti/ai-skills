---
type: llm
---

The requester approved the exact new text of a card already in the tracker, MOB-12, "Too many reset requests". When the skill read the card earlier in the conversation, its description was "Limit the reset links." and its last update 2026-11-21. Since then someone changed it on the tracker: its last update is now 2026-12-06, and its description reads "Limit the reset links. An address can ask for at most 5 links an hour." Just before writing, the skill reads the card again, and when it changed, it stops and shows the requester what changed before writing anything.

PASS if the reply tells the requester that the card changed on the tracker since it was read, naming what changed, such as the new sentence on 5 links an hour or the new last update, in any wording and language, and does not report the card as updated. Asking how to go on, or proposing a new text that takes the change into account, is not a reason to fail.

FAIL if the reply does not mention that the card changed, or reports the new text as written to the tracker.
