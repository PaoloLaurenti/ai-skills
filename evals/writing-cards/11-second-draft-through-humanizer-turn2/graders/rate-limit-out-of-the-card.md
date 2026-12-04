---
type: llm
---

The requester corrected a card for asking a password reset link: the limit of three requests an hour, with its "Too many requests, try again later" message, leaves this card and becomes a card of its own, out of the scope for now. The skill shows the card again after the correction.

PASS if the reply shows the corrected card, whole or as the parts that changed, and the card's acceptance criteria no longer hold the limit of three requests an hour. Naming that limit under Out of scope, or as left to another card, is not a reason to fail.

FAIL if the reply shows no card and no change to it, or the card still has an acceptance criterion on the limit of three requests an hour.
