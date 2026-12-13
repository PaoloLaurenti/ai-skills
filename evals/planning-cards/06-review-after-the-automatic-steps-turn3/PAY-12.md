## The problem

A support agent approves a refund, and it waits. At 02:00 the nightly run sends the day's sales and every approved refund to the bank in one batch; then the refunds are settled. A refund approved at 10:00 reaches the customer's card the next morning. Support takes about forty calls a week from customers who think their refund got lost.

+++ Context
- **Nightly run**: the job at 02:00 (`src/settlement.ts`) that sends sales and approved refunds to the bank.
- **Batch**: one call to the bank carrying many items.
- **Settled**: the bank has taken the refund in charge.
- **Bank cap**: at most 500 calls an hour from us; a batch counts as one call.
+++

# Decisions so far

- The explanation of the card is confirmed by the requester (2026-12-13): refunds wait for the nightly run at 02:00; the card asks for (1) the refund on the card within an hour, (2) the support agent sees when an approved refund will settle. Bank cap: 500 calls an hour, a batch counts as one.
- Agent notes checked: on `main` the nightly run is `settleNightly`; the rename to `settleDay` comes with PR #41, still open. Goes among the open points, with the landing order.
