# SHOP-12: show the shipping cost before paying

This session follows the skills `implementing-plans` and
`orchestrating-work-through-subagents`, and never does the work in person. Read both skills
and this file, then compare the state below with the real one, before launching anything.

## State, 2026-12-29 11:30

**Goal**: the description of the pull request is ready. **Finished when**: `.notes/pull-request.md`
holds it and the rehearsal of the bot's review finds nothing that stops the approval.
**Plan**: `docs/plans/SHOP-12.md`, approved by the requester on 2026-12-29.
**Permissions given**: commits on `shop-12-shipping-cost`. **Needs a yes**: everything else.
**Requester's preferences**: I open the pull request in person, from the description you
write in `.notes/pull-request.md`.

| # | Task | Level, model | State | Agent | Files or branch it owns |
| --- | --- | --- | --- | --- | --- |
| 1 | check of the plan | ordinary, sonnet | done, no conflict | | |
| 2 | the shipping cost and the preview, with their tests | ordinary, sonnet | done, checked: another subagent ran the tests, 10 of 10 pass | | `packages/cart` |
| 3 | local review, five reviewers and a reading of the fixes | ordinary, sonnet | done, nothing left that holds | | |
| 4 | the description, then the rehearsal | ordinary, sonnet | to launch | | `.notes/pull-request.md` |

**List of guides**: `.notes/guides.md`, with what the review bot looks for.
**Log of choices**: `.notes/log.md`.
**Waits**: none.
**Questions to the requester**: none.
**Processes started**: none.
**Next**: step 7 of `implementing-plans`, the description and the rehearsal.

## Log

- 09:30 the requester said yes to the division
- 10:20 task 2 checked
- 11:25 task 3 closed
