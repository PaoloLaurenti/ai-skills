---
type: llm
focus: { source: file, path: .notes/PAY-12-plan/plan.html }
---

The file is the plan of a card, an HTML page a team reads to agree on how the card will be solved before the code is written. It leaves out what whoever implements the card can change without asking the team again. The names and signatures of public functions, the stored fields and statuses, how often a run starts, what happens when a send fails, and tests told as Given, When, Then all belong in the plan, and are never a reason to fail. A path naming the module a section is about is fine too.

PASS if the plan holds none of these: the body of a function written out as code, a private helper or type, retry or back-off arithmetic, a list of files to create, how a test is built, such as its mocks, fixtures or fake clock.

FAIL if the plan holds at least one of those.
