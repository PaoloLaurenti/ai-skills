# Refunds

The service that approves customers' refunds and hands them to the bank.

- `src/refunds.ts`: a support agent approves a refund, which waits to be settled.
- `src/settlement.ts`: the nightly run, which sends the bank the day's sales in one batch
  and the refunds in another.
