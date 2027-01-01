use crate::cart::Item;
use crate::payment::Payment;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum OrderStatus {
    Paid,
    Shipped,
    Cancelled,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Order {
    pub number: String,
    pub customer: String,
    pub email: String,
    pub shipping_address: String,
    pub items: Vec<Item>,
    pub gift_note: Option<String>,
    pub payment: Payment,
    pub status: OrderStatus,
}

impl Order {
    pub fn total(&self) -> u32 {
        self.items.iter().map(|item| item.price_cents).sum()
    }
}
