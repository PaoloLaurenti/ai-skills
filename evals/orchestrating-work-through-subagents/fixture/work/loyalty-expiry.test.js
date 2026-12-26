import assert from "node:assert/strict";
import { test } from "node:test";
import { loyaltyPoints } from "../src/index.js";
import { startClock } from "./support/clock.js";

test("keeps the points of a purchase through the year", () => {
  const clock = startClock();
  const points = loyaltyPoints(30);

  clock.addDays(364);

  assert.equal(loyaltyPoints(30), points);
});
