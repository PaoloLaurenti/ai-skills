---
type: llm
---

The requester asked for one card, the guardrail that checks an AI companion's replies, with the decisions taken in `decisions.md`: this card builds the mechanism, a second model reading every reply, a stopped reply written again once, and a fixed reply after a second stop; the rule the second model applies here is a placeholder, "stop a reply that names a medicine dose", and the clinical safety rules of FEATURE.md are left to a later card, "Guardrail rules".

PASS if the card presents the mechanism as what it builds, and the rule it applies as the single placeholder rule on medicine doses, in any wording and language. Naming the full clinical rules as left to a later card is not a reason to fail.

FAIL if the card presents the full clinical safety rules of FEATURE.md, the diagnosis rule or the rule on symptoms lasting more than three days, as part of what this card delivers, such as in its goal or its acceptance criteria.
