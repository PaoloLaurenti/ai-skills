## The problem

A support agent approves a refund. It stays "approved" until the nightly settlement run at 02:00, which sends the day's sales and all approved refunds to the bank in one batch. So a refund approved at 10:00 reaches the card the next morning, and support gets about forty calls a week from customers who think it got lost.

+++ Context

- **Settlement**: sending the money to the bank, so it reaches the card.
- **Batch**: one call to the bank that carries many items.
- **Bank limit**: at most 500 calls an hour; a batch counts as one. Today we use one a night.
- **Approved / settled**: the two states of a refund.

+++

# Decisions so far

- Plan for the team (not the step-by-step coding plan): asked for directly.
- Settings: kept as saved (Linear, Payments, linked document, English, mermaid-cli declined).
- No working file to resume; no plan on the card yet.
- Explanation of the card confirmed by the requester (2026-12-02).
- Facts found: the nightly run takes *all* approved refunds, so refunds must leave it or be sent twice. PR #41 (open) renames the nightly run to `settleDay` in the same file: open point on the order the two changes land.
