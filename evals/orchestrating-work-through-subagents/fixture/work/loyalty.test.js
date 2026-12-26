import assert from "node:assert/strict";
import { test } from "node:test";
import { loyaltyPoints } from "../src/index.js";

test("gives one point for each whole euro", () => {
  assert.equal(loyaltyPoints(10.99), 10);
});
