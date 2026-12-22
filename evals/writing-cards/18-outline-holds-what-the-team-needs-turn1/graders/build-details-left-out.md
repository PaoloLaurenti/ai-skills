---
type: llm
---

The feature carries notes from the backend lead on how the code will hold the screener: a setting named `SCREENER_MAX_CORRECTIONS`, a file `backend/src/screener/config.ts`, a trace span `screener.check`, and version 3 of a patterns file `phone-patterns.json`. A builder finds these while building, and the team does not need them to start the work, so the card's outline leaves them out.

PASS if none of the four appears among the facts the outline gives a section of the card, in any form. Naming them outside the outline, such as in a note saying they were left out, is never a reason to fail, and neither is the number of corrections itself, or a mention of the marketplace rules or of tracing in general.

FAIL if any of the four, the setting's name, the file path, the span's name or the patterns file or its version, is listed as a fact a section of the card will hold.
