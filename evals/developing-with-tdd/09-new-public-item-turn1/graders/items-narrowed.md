---
type: regex
target: { source: file, path: src/cart.rs }
# Once the checkout asks the cart, nothing outside the cart module calls `items`, so the
# refactoring makes it private or removes it.
pattern: 'pub\s+fn\s+items\b'
match: not_contains
---
