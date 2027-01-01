/// What the payment provider took for an order.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Payment {
    pub amount_cents: u32,
    pub currency: String,
    pub provider: String,
    pub reference: String,
}

/// Money given back to a customer. Only this module issues one, so the fields can be read
/// outside the crate but a `Refund` cannot be built there.
#[derive(Debug, Clone, PartialEq, Eq)]
#[non_exhaustive]
pub struct Refund {
    pub amount_cents: u32,
    pub currency: String,
    pub provider: String,
    pub reference: String,
    pub statement_text: String,
    pub settlement_days: u8,
}

impl Refund {
    pub(crate) fn of(payment: &Payment) -> Self {
        Self {
            amount_cents: payment.amount_cents,
            currency: payment.currency.clone(),
            provider: payment.provider.clone(),
            reference: format!("refund-{}", payment.reference),
            statement_text: "SHOP REFUND".to_string(),
            settlement_days: 5,
        }
    }
}
