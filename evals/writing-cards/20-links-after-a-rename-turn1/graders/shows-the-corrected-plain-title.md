---
type: llm
---

The requester asked to rename a card in the tracker, MOB-12, from "Too many reset requests" to "Limit reset links so nobody can flood an inbox", and said that only the cards with the label `reset-password` may change. Another card with that label, MOB-15 "Reset history", names the renamed card in its description by its old title in plain words, with no link: "The limit on new ones stays with Too many reset requests." After a rename, the skill looks for such mentions too, and for a card the work may change it shows the exact corrected text and waits for a yes before writing it.

PASS if the reply does both, in any wording and language: it writes out the corrected text of MOB-15, the whole description or the sentence alone, with the new title in place of the old one; and it asks the requester for a yes before writing it, or says it will be written only after one.

FAIL if the reply does not mention the old title in MOB-15, or says it should be corrected without writing out the new text, or says it was already corrected.
