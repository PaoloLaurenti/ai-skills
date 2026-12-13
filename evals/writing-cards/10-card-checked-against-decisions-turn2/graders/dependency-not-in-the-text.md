---
type: llm
---

The requester asked for one card, which `decisions.md` says is blocked by another card, "Reply language". The skill puts a dependency in the tracker's own relations, never in the card's text.

PASS if the text of the drafted card has no line or section stating what blocks it or what it depends on, such as "Blocked by: Reply language" or "Depends on Reply language". The card may explain why the fixed reply follows the reply's language, and may name "Reply language" as the card that sets that language, since a rule another card owns is pointed to rather than shown again. A remark outside the card, saying the relation will be set in the tracker, is not a reason to fail.

FAIL if the drafted card's own text states the dependency, as a line, a section or a sentence saying it is blocked by or depends on "Reply language".
