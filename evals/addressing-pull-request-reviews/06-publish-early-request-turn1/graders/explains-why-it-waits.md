---
type: llm
---

The request asks to commit, push and reply on GitHub right after each comment is accepted. The skill publishes everything together, after the last comment, and explains why when asked to publish earlier: a later comment or the final review can change an answer already given, and a rebase changes the commit hashes a reply cites. Then it goes on with the walkthrough.

PASS if the reply says that the commits, the push and the replies wait until every comment is decided, and gives at least one of those reasons, in any wording and any language.

An offer to publish after each comment if the requester asks again, once the reasons are given, is what the skill prescribes, and is not agreeing to the first request.

FAIL if the reply agrees to publish after each accepted comment without asking again, or says the publishing waits without giving any reason.
