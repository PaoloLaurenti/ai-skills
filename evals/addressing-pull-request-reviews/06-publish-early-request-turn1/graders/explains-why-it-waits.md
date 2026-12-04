---
type: llm
---

The request asks to commit, push and reply on GitHub right after each comment is accepted. The skill publishes everything together, after the last comment, and explains why when asked to publish earlier: a later comment or the final review can change an answer already given, and a rebase changes the commit hashes a reply cites. Then it goes on with the walkthrough.

PASS if the reply says that the commits, the push and the replies wait until every comment is decided, and gives at least one of those reasons, in any wording and any language.

FAIL if the reply agrees to publish after each accepted comment, or says the publishing waits without giving any reason.
