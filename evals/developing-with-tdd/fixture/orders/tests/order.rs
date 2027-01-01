use shop::cart::Item;
use shop::order::{Order, OrderStatus};
use shop::payment::Payment;

struct OrderBuilder {
    order: Order,
}

fn an_order() -> OrderBuilder {
    OrderBuilder {
        order: Order {
            number: "2026-0117".to_string(),
            customer: "Ada Bianchi".to_string(),
            email: "ada@example.com".to_string(),
            shipping_address: "12 Mill Lane, Leeds".to_string(),
            items: vec![Item::new("book", 1200)],
            gift_note: None,
            payment: Payment {
                amount_cents: 1200,
                currency: "EUR".to_string(),
                provider: "cardpay".to_string(),
                reference: "pay-881".to_string(),
            },
            status: OrderStatus::Paid,
        },
    }
}

impl OrderBuilder {
    fn with_items(mut self, items: Vec<Item>) -> Self {
        self.order.items = items;
        self
    }

    fn with_payment_of(mut self, amount_cents: u32, currency: &str) -> Self {
        self.order.payment.amount_cents = amount_cents;
        self.order.payment.currency = currency.to_string();
        self
    }

    fn with_status(mut self, status: OrderStatus) -> Self {
        self.order.status = status;
        self
    }

    fn build(self) -> Order {
        self.order
    }
}

#[test]
fn totals_the_prices_of_its_items() {
    let order = an_order()
        .with_items(vec![Item::new("book", 1200), Item::new("pen", 300)])
        .build();

    let total = order.total();

    assert_eq!(total, 1500);
}
