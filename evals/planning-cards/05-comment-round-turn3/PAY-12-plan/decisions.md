# Decisions for PAY-12 "Settle refunds within the hour"

Taken on 2026-12-22 by the requester.

1. **How often refunds go to the bank**: one batch every 10 minutes. Dropped: one call per approval, which can pass the bank's cap of 500 calls an hour.
2. **A separate queue**: no, `approvedRefunds()` already gives the waiting refunds. Dropped: the queue the card's agent notes suggest, a second record that can diverge.
3. **The nightly run**: sales only. Dropped: refunds there too as a safety net, since the next refund run already takes every refund that still waits. (The first reason given, that two runs could send the same refund, no longer holds: `takeApprovedRefunds()` takes and marks in one step.)
4. **Duplicates**: not known whether the bank discards a refund received twice with the same id. Design with a state saved before sending (`sending`) and a rule for refunds stuck in it; the question to the bank is an open point. Dropped: simply sending again.
5. **Time the bank takes**: it credits a batch within 20 minutes, and accepts any number of batches, refunds-only ones included (requester's answer). The cap of 500 calls an hour still holds (`src/bank.ts`, comment on the card).
6. **What the agent sees**: approval time plus one hour, from a stored `approvedAt` written by `approveRefund`. Dropped: the time of the next run.
7. **Agent's screen**: in another repository, acme/support-desk, outside this card. This service exposes the value.
8. **Scheduler**: ours, already starts the 02:00 run, can start a job at any interval.
9. **Pull request #41**: merged first; the plan uses `settleDay`. Known only from the card's agent notes, not checked.
10. **Language**: English. **Rate**: 150 words a minute, not to be written in any instruction file.
Proposed while drafting, not yet confirmed by the requester:

- `takeApprovedRefunds()` replaces `approvedRefunds()`: it moves refunds to `sending` and returns them in one step.
- A refund left in `sending` is corrected by a person; later runs end with an error naming it. Who is told is an open point.
- Refunds approved before the release have no `approvedAt` and no `settlesBy`.

Also decided by the requester:

11. **Folder**: `.notes/PAY-12-plan/`, page `plan.html`.
