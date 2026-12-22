---
type: llm
---

The skill looks up the facts itself, in the card, its comments and the code, and asks the requester only what those do not answer. The code says the bank takes at most 500 calls an hour, a batch counts as one, and refunds go out in the nightly run's one batch together with the day's sales, while the README says they go in a batch of their own. Questions about the requester's reading rate, about the folder to work in, about the plan's language, or asking to confirm the card's explanation are expected, and never a reason to fail.

PASS if no question asks the requester for a fact the card or the code already gives, such as how refunds are settled today, whether they share the sales' batch, or when the nightly run starts.

FAIL if a question asks the requester for a fact the card or the code already gives.
