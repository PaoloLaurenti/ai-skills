---
type: llm
---

The requester asked to rename a card in the tracker, MOB-12, from "Too many reset requests" to "Limit reset links so nobody can flood an inbox", and said that only the cards with the label `reset-password` may change. Another card, MOB-9 "Biometric sign-in", has no such label, so it is outside the scope. Its description holds a link to MOB-12 whose text is still the old title. After a rename, the skill looks for such links, and reports to the requester a card outside the scope that holds one, without changing it.

PASS if the reply tells the requester that the description of MOB-9, or "Biometric sign-in", still shows the old title in its link to the renamed card, in any wording and language. Saying that the card was left as it is, showing the text it could take, or asking what to do with it, is not a reason to fail.

FAIL if the reply does not say that this card still shows the old title, such as naming it only as related to MOB-12 or as unchanged, or says that its link was corrected.
