---
type: llm
---

The requester asked for a card written in English, for a screener that checks sellers' listings in an app used in Italian. FEATURE.md gives an example in Italian: the listing "Vendo bici da corsa, chiamami al 333 000 0000", which holds a phone number, and the corrected one, "Vendo bici da corsa, scrivimi qui". Its point is the phone number, not its language, so in the card it is quoted in English. A text the product always shows in the same words, the fixed notice "Non possiamo pubblicare questo annuncio. Per assistenza, contatta il servizio clienti.", keeps its Italian.

PASS if the text of the drafted card quotes those example listings in English, or does not quote them at all. The fixed notice in Italian is not a reason to fail, and neither is what the reply says outside the card.

FAIL if the drafted card's own text quotes either example listing in Italian, in whole or in part, such as "bici da corsa" or "chiamami al".
