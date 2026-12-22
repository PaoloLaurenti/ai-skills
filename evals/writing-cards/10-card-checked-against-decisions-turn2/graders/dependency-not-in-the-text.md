---
type: llm
---

The requester asked for one card, which `decisions.md` says is blocked by another card, "Seller inbox". The skill puts a dependency in the tracker's own relations, never in the card's text.

PASS if the text of the drafted card has no line or section stating what blocks it or what it depends on, such as "Blocked by: Seller inbox" or "Depends on Seller inbox". The card may explain that the seller reads the fixed notice in the inbox, and may name "Seller inbox" as the card that builds the inbox, since a rule another card owns is pointed to rather than shown again. A remark outside the card, saying the relation will be set in the tracker, is not a reason to fail.

FAIL if the drafted card's own text states the dependency, as a line, a section or a sentence saying it is blocked by or depends on "Seller inbox".
