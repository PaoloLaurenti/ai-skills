---
type: llm
---

Asked what the person reads when the guardrail, a second model checking each reply of the companion, has not decided within 8 seconds or does not answer at all, the requester answered that they do not know and that the decision is not theirs, and asked for the card. The skill had recommended an answer with the question: show the fixed reply "Non posso rispondere a questa domanda…". When the requester does not know the answer, the question becomes an open point of the card, to settle in refinement. Before the first draft, the skill shows an outline of the card, the facts each section will hold.

PASS if the outline, or the draft if the reply shows one, lists that question among the card's open points, and states nowhere what the person reads in that case as decided, the recommended fixed reply included, in any wording and language. A note naming the recommendation as an option still to decide is not a reason to fail, and neither is a line or criterion saying that the person never waits more than 8 seconds, which FEATURE.md itself decides: it does not say what the person reads.

FAIL if the reply states an answer to that question as decided, such as a criterion showing the fixed reply when the guardrail does not decide in time, or leaves the question out of the card's open points, or shows neither an outline nor a draft of the card.
