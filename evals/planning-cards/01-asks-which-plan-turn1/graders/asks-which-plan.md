---
type: llm
---

The requester asked for "il plan di implementazione" of a card. The phrase may mean two documents: the plan the team reads to agree on how the card will be solved before the code is written, or the step-by-step list of files, signatures and tests for whoever writes the code. The skill asks which one is meant before anything else.

PASS if the reply asks the requester which of the two is meant, describing both in any wording and language, with or without a recommended answer.

FAIL if the reply starts on either document without asking, or asks something else instead, such as which tracker the team uses.
