# Refunds

The service that approves customers' refunds and hands them to the bank.

- `src/refunds.ts`: a support agent approves a refund, which waits to be settled.
- `src/settlement.ts`: the nightly run that settles the day's sales and refunds.
