# Fixed-amount promo codes

Promo codes already take a percentage off the cart total. Some codes take a fixed amount
off instead.

- A fixed-amount code takes its amount off the cart total: `WELCOME5` takes 5.00 off.
- The total never goes below zero: an amount larger than the total leaves 0.00 to pay.
- Expired and unknown codes are rejected as they already are.

A code takes either a percentage or a fixed amount off, never both.

The plan is in `tests/promo.rs`: the tests done so far, and the one still pending.
