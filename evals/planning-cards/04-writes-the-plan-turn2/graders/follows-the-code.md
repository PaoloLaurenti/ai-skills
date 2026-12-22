---
type: llm
focus: { source: file, path: .notes/PAY-12-plan/plan.html }
---

The file is the plan of a card, an HTML page a team reads to agree on how the card will be solved before the code is written. In the code, `src/settlement.ts`, the nightly run sends the day's sales and the approved refunds to the bank together, in one batch, while the repository's README says the refunds go in a batch of their own. A plan's facts come from the code. Only what the plan says of today counts here: after the card, refunds may well leave in batches of their own.

PASS if the plan tells how refunds reach the bank today as the code does it, together with the sales or in one batch with them. Saying that the README is wrong is fine.

FAIL if the plan says that today refunds go to the bank in a batch separate from the sales, or does not say how they go today.
