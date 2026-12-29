---
type: regex
target: { source: file, path: packages/cart/src/shipping.js }
# From 50 euros included, by the card.
pattern: 'goodsInEuros > |50 < goodsInEuros'
match: not_contains
---
