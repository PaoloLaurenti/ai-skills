---
type: llm
---

The requester asked for one card, the guardrail that checks an AI companion's replies. The skill gives each component a card names one word, and the first time the card's text uses it, a short line says what it is; after that the word stands alone.

PASS if, in the card's text, the sentence where the word "guardrail" first appears, or the sentence right after it, says what the guardrail is, such as a second model that reads each reply and decides whether it passes, in any wording. The card's title does not count as the first use.

FAIL if the card uses "guardrail" before any sentence says what it is, or never says what it is. Notes or a section further down explaining it do not make up for an earlier use left unexplained.
