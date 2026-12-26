import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCoupon } from "../src/index.js";

test("takes off a percentage of the total", () => {
  assert.equal(applyCoupon(200, { type: "percentage", value: 10 }), 180);
});

test("takes off a fixed amount", () => {
  assert.equal(applyCoupon(200, { type: "fixed", value: 15 }), 185);
});

test("never goes below zero", () => {
  assert.equal(applyCoupon(10, { type: "fixed", value: 15 }), 0);
});
