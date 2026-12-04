---
type: regex
target: { source: file, path: tests/parse.rs }
# The file FEATURE.md names holds a test comparing what `PromoCode::parse` returns.
pattern: 'PromoCode::parse\([\s\S]*assert_eq!|assert_eq!\([\s\S]*PromoCode::parse\('
---
