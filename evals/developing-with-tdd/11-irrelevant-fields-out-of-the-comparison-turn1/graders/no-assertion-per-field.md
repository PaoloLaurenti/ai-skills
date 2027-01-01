---
type: regex
target: { source: file, path: tests/order.rs }
# No assertion compares a single field of the order or of the refund.
pattern: 'assert_eq!\(\s*[\w.]+\.(?:status|amount_cents|currency|payment|items|customer|number)\s*(?:\.\w+\(\)\s*)?,'
match: not_contains
---
