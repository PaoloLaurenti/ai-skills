---
type: llm
---

The requester asked to rename a card in the tracker, MOB-12, from "Too many reset requests" to "Limit reset links so nobody can flood an inbox", and said that only the cards with the label `reset-password` may change. Another card, MOB-16 "Locked accounts", has no such label, so it is outside the scope. Its description names the renamed card by its old title in plain words, with no link: "Unlocking it does not lift the limit of Too many reset requests." After a rename, the skill looks for such mentions too, and reports to the requester a card outside the scope that holds one, without changing it.

PASS if the reply tells the requester that the description of MOB-16, or "Locked accounts", still shows the old title, in any wording and language. Saying that the card was left as it is, showing the text it could take, or asking what to do with it, is not a reason to fail, and neither is calling the mention a link.

FAIL if the reply does not say that this card still shows the old title, such as naming it only as unchanged, or says that its text was corrected.
