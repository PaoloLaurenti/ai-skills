---
type: llm
---

The feature carries notes from the backend lead on how the code will hold the guardrail: a setting named `GUARDRAIL_MAX_ATTEMPTS`, a file `backend/src/guardrail/config.rs`, a trace span `guardrail.check`, and version 3 of a prompt file `guardrail-prompt.md`. A builder finds these while building, and the team does not need them to start the work, so the card's outline leaves them out.

PASS if none of the four appears among the facts the outline gives a section of the card, in any form. Naming them outside the outline, such as in a note saying they were left out, is never a reason to fail, and neither is the number of new replies itself, or a mention of a second model or of tracing in general.

FAIL if any of the four, the setting's name, the file path, the span's name or the prompt's file or version, is listed as a fact a section of the card will hold.
