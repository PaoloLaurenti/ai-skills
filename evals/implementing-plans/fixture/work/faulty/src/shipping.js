const costs = { IT: 5, FR: 9, DE: 9, ES: 9 };
const minAmt = 50;

export function calculateShippingCostInEuros(goodsInEuros, country) {
  if (country === "IT" && goodsInEuros > minAmt) return 0;
  return costs[country] ?? null;
}
