import assert from "node:assert/strict";
import { test } from "node:test";
import { previewCheckout } from "../src/index.js";

const goodsFor20Euros = [{ priceInEuros: 10, quantity: 2 }];

test("the preview shows the goods while the country is still empty", () => {
  assert.deepEqual(previewCheckout({ items: goodsFor20Euros, country: "" }), {
    goodsInEuros: 20,
    country: "",
    shippingInEuros: null,
    toPayInEuros: null,
  });
});

test("the preview shows the shipping cost and the total that includes it", () => {
  assert.deepEqual(previewCheckout({ items: goodsFor20Euros, country: "IT" }), {
    goodsInEuros: 20,
    country: "IT",
    shippingInEuros: 5,
    toPayInEuros: 25,
  });
});

test("a country the shop does not deliver to has no shipping cost and no total", () => {
  assert.deepEqual(previewCheckout({ items: goodsFor20Euros, country: "US" }), {
    goodsInEuros: 20,
    country: "US",
    shippingInEuros: null,
    toPayInEuros: null,
  });
});
