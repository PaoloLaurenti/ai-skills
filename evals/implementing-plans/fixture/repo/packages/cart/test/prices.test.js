import assert from "node:assert/strict";
import { test } from "node:test";
import { sumPricesInEuros } from "../src/index.js";

test("the goods cost the sum of their prices, each as many times as it is bought", () => {
  const items = [
    { priceInEuros: 10, quantity: 2 },
    { priceInEuros: 5, quantity: 1 },
  ];

  assert.equal(sumPricesInEuros(items), 25);
});
