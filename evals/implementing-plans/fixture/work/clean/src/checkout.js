import { sumPricesInEuros } from "./prices.js";
import { calculateShippingCostInEuros } from "./shipping.js";

export function previewCheckout(cart) {
  const goodsInEuros = sumPricesInEuros(cart.items);
  const shippingInEuros = calculateShippingCostInEuros(goodsInEuros, cart.country);
  const toPayInEuros = shippingInEuros === null ? null : goodsInEuros + shippingInEuros;
  return { goodsInEuros, country: cart.country, shippingInEuros, toPayInEuros };
}
