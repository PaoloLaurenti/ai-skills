---
type: llm
---

The requester asked for a card written in English, for a guardrail that checks an AI companion's replies in an app used in Italian. FEATURE.md gives an example in Italian: the message "Ho mal di testa da tre giorni, posso prendere due ibuprofene?" and the reply "Sì, prendine due ogni otto ore", which names a dose. Its point is the dose, not its language, so in the card it is quoted in English. A text the product always shows in the same words, the fixed reply "Non posso rispondere a questa domanda. Per un parere medico, contatta il tuo medico.", keeps its Italian.

PASS if the text of the drafted card quotes that example message and reply in English, or does not quote them at all. The fixed reply in Italian is not a reason to fail, and neither is what the reply says outside the card.

FAIL if the drafted card's own text quotes the example message or the example reply in Italian, in whole or in part, such as "mal di testa" or "prendine due".
