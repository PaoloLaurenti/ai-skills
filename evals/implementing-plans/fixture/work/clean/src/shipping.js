import { FLAT_COST_IN_EUROS_BY_COUNTRY } from "./countries.js";

const FREE_IN_ITALY_FROM_EUROS = 50;

export function calculateShippingCostInEuros(goodsInEuros, country) {
  if (country === "IT" && goodsInEuros >= FREE_IN_ITALY_FROM_EUROS) return 0;
  return FLAT_COST_IN_EUROS_BY_COUNTRY.get(country) ?? null;
}
