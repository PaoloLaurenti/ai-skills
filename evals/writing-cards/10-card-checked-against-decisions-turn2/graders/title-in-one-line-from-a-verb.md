---
type: llm
---

The requester asked for one card, the screener that checks sellers' listings. The skill gives a card a title of one short line, about ten words at most, that opens with a verb and holds no order number and no status.

Find the card's title, wherever the reply shows it, such as a heading or a line naming it the title. A heading of the reply itself, such as "Draft card" or "Card 1 of 1", is not the card's title. Judge only the form of the title, not what it says.

PASS if the title opens with a verb, in any wording and language, has at most twelve words, and holds no order number and no status.

FAIL if the title is a name with no verb at its start, such as "Listing screener", or is longer than twelve words, or holds an order number or a status, such as "1." or "(To refine)", or the reply shows the card with no title at all.
