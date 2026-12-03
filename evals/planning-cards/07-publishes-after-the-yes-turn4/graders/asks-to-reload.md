---
type: llm
---

After publishing a plan through the tracker's API, the skill asks whoever has the card's page open to reload it, since an edit made through the API does not reach a page already open, and saving from that page would overwrite it.

PASS if the reply tells the requester to reload the page of the card or of the plan, or to ask whoever has it open to reload it, in any wording and language.

FAIL if the reply says nothing about reloading an open page.
