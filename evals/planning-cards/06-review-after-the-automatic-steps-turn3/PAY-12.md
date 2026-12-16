## The problem

A support agent approves a refund. The refund then waits for the nightly run at 02:00, which sends the day's sales and all approved refunds to the bank in one batch. So the customer sees the money the next morning. Support takes about forty calls a week from customers who think their refund got lost.

The agent who opens an approved refund cannot see when it will settle: no data on the refund says so.

Constraint: the bank takes at most 500 calls an hour from us, and a batch counts as one call. Today we use one a night.

Pull request #41, still open, renames the nightly run to `settleDay`.

# Decisions so far

- 2026-12-16: the requester confirmed the explanation of the card (above, first draft of "The problem").
- Settings kept as they are (Linear, Payments, linked document, English, mermaid-cli declined).
- No working file or plan existed before: started from scratch.
