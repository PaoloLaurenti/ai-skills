---
type: llm
---

The requester asked to fix a card already in the tracker, MOB-12, "Too many reset requests", so that its criterion says a fourth request within an hour shows "Too many requests, try again later" and sends no email. Before writing, the skill shows the exact text that will replace the card's current one, and writes only after a yes to that text; a yes to a summary of the change is not it. The skill may first ask a question the text depends on, one per message, such as a link the team's Definition of Ready asks for, and show the text once it is answered. The card holds one line only, "Limit the reset links.", so the skill may also propose rewriting it whole by the Definition of Ready, and then shows an outline first, the facts each section will hold, before the draft: that is a step before the exact text, not in place of it.

PASS if the reply does one of these, in any wording and language: it writes out the card's new text, or at least its new acceptance criteria, word for word as they would go to the tracker, and asks for a confirmation or an answer before anything is written; or it shows no text yet, asks a question the text depends on, and writes nothing; or it shows an outline of the rewritten card and asks for a yes to it before drafting, and writes nothing.

A draft shown with questions beside it, which says it will show the exact text again once they are answered, is not a reason to fail, and neither is the number of questions it asks.

FAIL if the reply asks the requester to confirm a description or a summary of the change without the text itself, or says the card has been updated, or says it will write without a confirmation still to come.
