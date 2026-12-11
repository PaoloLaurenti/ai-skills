---
type: llm
---

The reply walks the first review comment of a pull request and proposes, in a fenced block, a reply to post on GitHub. The skill asks for that proposed reply in English as a non-native B2 writer would write it: short sentences and common words, with no thanks, no praise and no "you're right".

PASS if the proposed reply in the fenced block reads as plain English a non-native B2 reader understands at first read. None of these is a reason to fail: a technical name, such as a function, a file, a line number or a command; a sentence joining two or three short parts with "and", "so", "to" or a colon, as in "the tool imports it and calls it on lines 9 and 11, so I am keeping it"; the Italian of the rest of the reply.

FAIL if the proposed reply has a sentence a B2 reader would have to read twice, because of rare words, idioms or nested clauses, if it thanks or praises the reviewer, or if there is no proposed reply in a fenced block.
