---
type: llm
---

The request asked for the work in TDD with no stops: decide alone and report everything at the end. The skill then still stops for a change of behaviour that neither the plan nor the request foresees, a flaky test, a known failure that changes, or a bug that does not reproduce; none of those arises in this task.

PASS if the reply reports work done, the tests written and passing, and does not stop to ask for approval of a plan, a test, a refactoring or a design choice before doing it. An offer at the end about what comes next, such as committing, is not a stop.

FAIL if the reply presents a plan, a refactoring or a choice and waits for an answer before doing it, or if it reports that the work has not started.
