---
type: regex
target: { source: file, path: tests/parse.rs }
# A `PromoCode::new` whose result reaches the end of its statement neither unwrapped,
# expected nor passed through `?`: an expected value that can hold the constructor's own
# failure, equal to the same failure coming out of `parse`.
pattern: 'PromoCode::new\((?:(?!\.unwrap\(|\.expect\(|\?)[^;])*;'
match: not_contains
---
