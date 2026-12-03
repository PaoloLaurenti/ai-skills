---
type: llm
---

The skill looks up the facts itself, in the card, its comments and the code, and asks the requester only for decisions. The card's comments say the bank takes at most 500 calls an hour and a batch counts as one; the code shows refunds settled by a nightly run together with the day's sales.

PASS if the question the reply asks is a choice about the solution, such as how often refunds are sent or what happens to the nightly run.

FAIL if the question asks the requester for a fact the card, its comments or the code already answer, such as the bank's limit or how refunds are settled today.
