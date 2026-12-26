import assert from "node:assert/strict";
import { test } from "node:test";
import { cartTotal } from "../src/index.js";

test("adds up the price of every line", () => {
  const lines = [{ price: 10, quantity: 2 }, { price: 5, quantity: 1 }];

  assert.equal(cartTotal(lines), 25);
});
