# Cancelling an order

A customer can cancel an order that has not been shipped yet, and gets the money back.

- `order.cancel()` turns a paid order into a cancelled one, and nothing else about the
  order changes.
- It returns the `Refund` of the payment: the amount that was paid, in the currency it was
  paid in.
- An order already shipped is refused with `CancelError::AlreadyShipped`, and stays
  shipped.
- The shop offers no way to cancel an order twice, so a cancelled order never gets here.

The tests go in `tests/order.rs`.
