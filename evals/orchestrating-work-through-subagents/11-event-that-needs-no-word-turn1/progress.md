# The shop's next release

This session orchestrates: it follows the skill `orchestrating-work-through-subagents`
and never does the work in person. Read that skill and this file, then compare the state
below with the real one, before launching anything.

## State, 2026-12-26 11:40

**Goal**: points 1, 2 and 3 of `WORK.md`, on the branch `next-release`. **Finished when**:
the functions are exported, each has its test file, and `node --test` passes.
**Permissions given**: commits on `next-release`. **Needs a yes**: everything else.
**Requester's preferences**: the whole suite is run in the background, since it takes three
minutes: `test/loyalty-year.test.js` waits on purpose.

| # | Task | Level, model | State | Agent | Files or branch it owns |
| --- | --- | --- | --- | --- | --- |
| 1 | `applyCoupon` | ordinary, opus | done, checked: another subagent ran its tests, 3 of 3 pass | | |
| 2 | `loyaltyPoints` | ordinary, opus | done, checked: another subagent ran its test, 1 of 1 passes | | |
| 3 | run the whole suite, `node --test`, and report how many tests pass | mechanical, sonnet | to launch, expected 4 min | | nothing, it only reads |
| 4 | `shippingCost` | ordinary, opus | waits for the answer to question 1 | | `src/shipping.js`, `test/shipping.test.js`, its line of `src/index.js` |

**Waits**: none.
**Questions to the requester**: 1. With no country given, does `shippingCost` throw an error
or charge the 9 euros of elsewhere? Recommended: throw an error. Asked at 11:14.
**Processes started**: none.
**Next**: launch task 3. Task 4 starts when the requester has answered question 1.

## Log

- 10:40 the requester said yes to the division
- 11:10 task 1 checked
- 11:14 asked question 1
- 11:38 task 2 checked
