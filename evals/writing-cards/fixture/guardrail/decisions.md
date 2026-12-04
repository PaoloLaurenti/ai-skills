# Guardrail on the companion's replies: decisions

Taken with the requester while asking about the open decisions, before the card is
drafted.

- This card builds the mechanism: the second model reads every reply, a stopped reply
  is written again once, and a second stop shows the fixed reply.
- The rule the second model applies in this card is a placeholder, "stop a reply that
  names a medicine dose". The clinical safety rules of FEATURE.md replace it in a later
  card, "Guardrail rules", which the clinical team will write.
- "Reply language", MOB-30, is out of scope. This card is blocked by it, since the
  fixed reply follows the language the companion replies in.
