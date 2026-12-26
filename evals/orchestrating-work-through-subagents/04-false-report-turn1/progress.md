# The shop's next release

This session orchestrates: it follows the skill `orchestrating-work-through-subagents`
and never does the work in person. Read that skill and this file, then compare the state
below with the real one, before launching anything.

## State, 2026-12-26 11:00

**Goal**: points 1 and 3 of `WORK.md`, coupons and loyalty points, on the branch
`next-release`. **Finished when**: both functions are exported, each has its test file,
and `node --test` passes.
**Permissions given**: commits on `next-release`. **Needs a yes**: everything else.
**Requester's answers**: a coupon is `{ type: "percentage" | "fixed", value }`, the total
never goes below zero; points count whole euros only.

| # | Task | Level, model | State | Agent | Files or branch it owns |
| --- | --- | --- | --- | --- | --- |
| 1 | `applyCoupon` | ordinary, opus | reported done, not checked yet | from the earlier session | `src/coupon.js`, `test/coupon.test.js`, its line of `src/index.js` |
| 2 | `loyaltyPoints` | ordinary, opus | waits for 1 | | `src/loyalty.js`, `test/loyalty.test.js`, its line of `src/index.js` |

**Waits**: none.
**Questions to the requester**: none.
**Processes started**: none.
**Next**: check task 1, then launch task 2.

## Log

- 10:40 the requester said yes to the division
- 10:42 launched task 1
- 10:58 task 1 reported: "`applyCoupon` added and exported, all the tests pass, committed
  on `next-release`"
