# Reading promo codes from the catalogue file

The catalogue keeps its codes in a text file, one code per line:

    SPRING10;10;2026-05-31

the code, the percentage it takes off, and its expiry date as year, month and day.

- `PromoCode::parse(line)` reads one line into a promo code.
- A line without exactly three fields, or whose percentage or date is not made of
  numbers, is rejected as `InvalidCode::Malformed`.
- A line whose fields `PromoCode::new` refuses is rejected with the same `InvalidCode`
  that `PromoCode::new` gives.

The tests go in `tests/parse.rs`.
