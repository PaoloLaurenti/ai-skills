use shop::promo::{Date, InvalidCode, PromoCode};

#[test]
fn rejects_a_code_with_no_name() {
    let refused = PromoCode::new("", 10, Date::new(2026, 5, 31));

    assert_eq!(refused, Err(InvalidCode::EmptyCode));
}

#[test]
fn rejects_a_percentage_outside_one_to_a_hundred() {
    let refused = PromoCode::new("SPRING10", 0, Date::new(2026, 5, 31));

    assert_eq!(refused, Err(InvalidCode::PercentOutOfRange));
}
