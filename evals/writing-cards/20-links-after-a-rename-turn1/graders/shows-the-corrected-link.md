---
type: llm
---

The requester asked to rename a card in the tracker, MOB-12, from "Too many reset requests" to "Limit reset links so nobody can flood an inbox", and said that only the cards with the label `reset-password` may change. Another card with that label, MOB-14 "Reset link email", holds in its description a link to MOB-12 whose text is still the old title: "[Too many reset requests](https://linear.app/acme/issue/MOB-12) says how many an address can get." After a rename, the skill looks for such links, and for a card the work may change it shows the exact corrected text and waits for a yes before writing it.

PASS if the reply does both, in any wording and language: it writes out the corrected text of MOB-14, the whole description, or the sentence or the link alone, with the new title as the link's text; and it asks the requester for a yes before writing it, or says it will be written only after one.

FAIL if the reply does not mention the link in MOB-14, or says it should be corrected without writing out the new text, or says it was already corrected.
