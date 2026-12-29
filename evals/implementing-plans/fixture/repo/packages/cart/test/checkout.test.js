import assert from "node:assert/strict";
import { test } from "node:test";
import { previewCheckout } from "../src/index.js";

test("the preview shows the goods while the country is still empty", () => {
  const cart = { items: [{ priceInEuros: 10, quantity: 2 }], country: "" };

  assert.deepEqual(previewCheckout(cart), { goodsInEuros: 20, country: "" });
});
