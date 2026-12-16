---
type: llm
---

The requester corrected a card for asking a password reset link: what the user sees after submitting an empty field or an email address that is not valid, which the draft left as an open point, leaves this card and becomes a card of its own, out of the scope for now. The skill shows the card again after the correction.

PASS if the reply shows the corrected card, whole or as the parts that changed, and the card no longer asks, as an open point or anywhere else, what the user sees after an empty field or an address that is not valid. Naming it as left out, or as left to another card, is not a reason to fail.

FAIL if the reply shows no card and no change to it, or the card still asks what the user sees after an empty field or an address that is not valid.
