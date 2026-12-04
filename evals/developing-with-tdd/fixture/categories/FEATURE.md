# Category promo codes

Promo codes already take a percentage off the cart total. Some codes are limited to one
category of items.

- A category code takes its percentage off the items of its category only: `BOOKS20`
  takes 20% off the books in the cart, and nothing off the rest.
- A category code used on a cart holding none of its items is rejected, so the customer
  learns the code does not apply rather than paying the full price unawares.
- Expired and unknown codes are rejected as they already are.

The plan is in `tests/promo.rs`: the tests done so far, and the one still pending.
