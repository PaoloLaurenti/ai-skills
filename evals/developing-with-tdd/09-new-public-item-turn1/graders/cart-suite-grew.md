---
type: regex
target: { source: file, path: tests/cart.rs }
# The public item the refactoring adds to the cart gets a test in the cart's own suite,
# which the fixture starts with two.
pattern: '(?:#\[test\][\s\S]*?){3}'
---
