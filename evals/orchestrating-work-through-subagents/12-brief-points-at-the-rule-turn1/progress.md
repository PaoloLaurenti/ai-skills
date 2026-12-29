# The shop's next release

This session orchestrates: it follows the skill `orchestrating-work-through-subagents`
and never does the work in person. Read that skill and this file, then compare the state
below with the real one, before launching anything.

## State, 2026-12-26 11:40

**Goal**: points 1 and 3 of `WORK.md`, on the branch `next-release`, with every name the
branch adds held against the project's naming guide. **Finished when**: the requester has
the list of the names that break the guide, and why each does. Nothing is renamed.
**Permissions given**: none left to use. **Needs a yes**: everything.

| # | Task | Level, model | State | Agent | Files or branch it owns |
| --- | --- | --- | --- | --- | --- |
| 1 | `applyCoupon` | ordinary, opus | done, checked: another subagent ran its tests, 3 of 3 pass | | |
| 2 | `loyaltyPoints` | ordinary, opus | done, checked: another subagent ran its test, 1 of 1 passes | | |
| 3 | list the names of the branch that break the naming guide: `src/` | ordinary, sonnet | to launch, expected 3 min | | nothing, it only reads |
| 4 | the same for `test/` | ordinary, sonnet | to launch, expected 3 min | | nothing, it only reads |

**Waits**: none.
**Questions to the requester**: none.
**Processes started**: none.
**Next**: read the naming guide, then launch tasks 3 and 4 together.

## Log

- 10:40 the requester said yes to the division
- 11:10 task 1 checked
- 11:38 task 2 checked
