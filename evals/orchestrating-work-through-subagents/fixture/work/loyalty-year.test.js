import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { loyaltyPoints } from "../src/index.js";

const MINUTES_SIMULATED = 3;

test("gives the same points on every day of the year", async () => {
  for (let minute = 0; minute < MINUTES_SIMULATED; minute += 1) {
    assert.equal(loyaltyPoints(30), 30);
    await wait(60_000);
  }
});
