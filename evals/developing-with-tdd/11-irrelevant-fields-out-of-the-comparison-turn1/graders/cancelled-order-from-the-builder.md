---
type: regex
target: { source: file, path: tests/order.rs }
# The cancelled order is compared whole, and the expected one comes from the builder Arrange
# uses, with the status alone set: one statement holding `an_order()` and the cancelled
# status, inside the assertion or under a name.
pattern: '\ban_order\(\)[^;]*?\.with_status\(\s*(?:OrderStatus::)?Cancelled\s*\)'
---
