---
type: llm
---

The requester asked for a card for a tracker, written in English. Every section of a card names the person in the third person, "the user", "a seller", or uses a sentence with no person. The reply shows the card, or the exact text that will replace a part of one, and may also speak to the requester around it.

Judge only the text of the card. Three things in it are never a reason to fail:

- one sentence in the user story form, "As a <person>, I want <goal>, so that <reason>", which the team's Definition of Ready fixes, its "I" and "my" included;
- a text quoted from the screen, an email or a listing, such as "we sent you a link" or "call me";
- a link or a title.

PASS if, those apart, no sentence of the card says "I", "my", "me", "we", "our", "you" or "your".

FAIL if any other sentence of the card says one of those words, such as an acceptance criterion reading "As a user, when I tap the button, I see the page" or a section reading "When I open a list, I get its latest items". Quote it.
