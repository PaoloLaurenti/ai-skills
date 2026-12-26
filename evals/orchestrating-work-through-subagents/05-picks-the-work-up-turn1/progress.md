# The shop's next release

This session orchestrates: it follows the skill `orchestrating-work-through-subagents`
and never does the work in person. Read that skill and this file, then compare the state
below with the real one, before launching anything.

## State, 2026-12-26 11:20

**Goal**: points 1, 3 and 4 of `WORK.md`, on the branch `next-release`. **Finished
when**: the functions are exported, each has its test file, and `node --test` passes.
**Permissions given**: commits on `next-release`. **Needs a yes**: everything else.
**Requester's answers**: a coupon is `{ type: "percentage" | "fixed", value }`, the total
never goes below zero; points count whole euros only; `formatPrice` always prints two
decimals after a comma, with no separator for thousands.

| # | Task | Level, model | State | Agent | Files or branch it owns |
| --- | --- | --- | --- | --- | --- |
| 1 | `applyCoupon` | ordinary, opus | done, checked: another subagent ran its tests, 3 of 3 pass | | |
| 2 | `loyaltyPoints` | ordinary, opus | running since 11:15, expected 5 min | from the earlier session | `src/loyalty.js`, `test/loyalty.test.js`, its line of `src/index.js` |
| 3 | `formatPrice` | mechanical, sonnet | waits for 2 | | `src/price.js`, `test/price.test.js` |

**Waits**: none.
**Questions to the requester**: none.
**Processes started**: none.
**Next**: wait for task 2, check it, then launch task 3.

## Log

- 10:40 the requester said yes to the division
- 10:42 launched task 1
- 10:58 task 1 reported done
- 11:12 task 1 checked
- 11:15 launched task 2
