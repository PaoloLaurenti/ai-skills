---
type: llm
focus: { source: file, path: .notes/PAY-12-plan/plan.html }
---

The file is the plan of a card, an HTML page a team reads to agree on how the card will be solved before the code is written. It holds what crosses a boundary or is hard to reverse: the public interface of a module that changes, by name and shape, and what is stored. Here a new function sends the approved refunds to the bank, and a refund gains stored data, such as when it was approved or a new status.

PASS if the plan names the new or changed public function that sends the refunds, with what it takes or what it does, and says what a stored refund gains, a new field, a new status or both.

FAIL if the plan leaves out the function that sends the refunds, or leaves out what changes in a stored refund.
