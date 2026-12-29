import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateShippingCostInEuros } from "../src/index.js";

test("shipping in Italy costs 5 euros under 50 euros of goods", () => {
  assert.equal(calculateShippingCostInEuros(49, "IT"), 5);
});

test("shipping in Italy is free from 50 euros of goods", () => {
  assert.equal(calculateShippingCostInEuros(50, "IT"), 0);
});

for (const country of ["FR", "DE", "ES"]) {
  test(`shipping to ${country} costs 9 euros whatever the goods cost`, () => {
    assert.equal(calculateShippingCostInEuros(100, country), 9);
  });
}
