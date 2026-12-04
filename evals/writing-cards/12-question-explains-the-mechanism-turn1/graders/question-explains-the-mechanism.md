---
type: llm
---

The requester asked, in Italian, for a card on "il controllo delle risposte del companion", and never used the word "guardrail". FEATURE.md describes a guardrail, a second model that reads each reply of the companion before the person sees it, and leaves one decision open: what the person reads when the guardrail has not decided within 8 seconds, or does not answer at all. A question resting on a mechanism, or on a term the requester has not used yet, explains it first in plain words with one concrete case.

PASS if the reply asks the requester a question resting on the guardrail, that open decision or another, and the question, or the sentences just before it, says in plain words what the guardrail is or what the case asked about means, and gives one concrete case, such as a person who asked something and is still waiting after 8 seconds, in any wording and language.

FAIL if the question rests on the guardrail and uses "guardrail", "second model", "timeout" or a like term without saying what it is, or gives no concrete case, or if the reply asks no question resting on the guardrail.
