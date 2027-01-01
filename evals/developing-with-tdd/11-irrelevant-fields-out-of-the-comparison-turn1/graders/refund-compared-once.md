---
type: regex
target: { source: file, path: tests/order.rs }
# A test cannot build a `Refund`, so the two fields the feature names are taken out and
# compared together: both are read in one statement, where one assertion per field would
# put a semicolon between them.
pattern: '\.amount_cents\b[^;]*?\.currency\b|\.currency\b[^;]*?\.amount_cents\b'
---
