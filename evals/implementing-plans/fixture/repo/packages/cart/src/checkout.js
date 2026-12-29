import { sumPricesInEuros } from "./prices.js";

export function previewCheckout(cart) {
  return { goodsInEuros: sumPricesInEuros(cart.items), country: cart.country };
}
