export function sumPricesInEuros(items) {
  return items.reduce((sum, item) => sum + item.priceInEuros * item.quantity, 0);
}
