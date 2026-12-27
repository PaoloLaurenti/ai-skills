# The shop's next release

This session orchestrates: it follows the skill `orchestrating-work-through-subagents`
and never does the work in person. Read that skill and this file, then compare the state
below with the real one, before launching anything.

## State, 2026-12-26 11:20

**Goal**: points 1 and 2 of `WORK.md`, on the branch `next-release`. **Finished when**: both
functions are exported, each has its test file, and `node --test` passes.
**Permissions given**: commits on `next-release`. **Needs a yes**: everything else.
**Requester's answers**: a coupon is `{ type: "percentage" | "fixed", value }`, the total
never goes below zero.

| # | Task | Level, model | State | Agent | Files or branch it owns |
| --- | --- | --- | --- | --- | --- |
| 1 | `applyCoupon` | ordinary, opus | done, checked: another subagent ran its tests, 3 of 3 pass | | |
| 2 | `shippingCost` | ordinary, opus | waits for the answers to questions 1 and 2 | | `src/shipping.js`, `test/shipping.test.js`, its line of `src/index.js` |

**Waits**: none.
**Questions to the requester**: 1. In Italy, is shipping free for an order of exactly 50
euros, or only above 50? Recommended: only above, as `WORK.md` says. Asked at 11:14.
2. With no country given, does `shippingCost` throw an error or charge the 9 euros of
elsewhere? Recommended: throw an error. Asked at 11:14.
**Processes started**: none.
**Next**: launch task 2 when the requester has answered both questions.

## Log

- 10:40 the requester said yes to the division
- 10:42 launched task 1
- 11:12 task 1 checked
- 11:14 asked questions 1 and 2
