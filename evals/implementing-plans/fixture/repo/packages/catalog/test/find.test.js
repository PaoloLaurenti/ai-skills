import assert from "node:assert/strict";
import { test } from "node:test";
import { findProducts } from "../src/index.js";

test("an archived product is not found", () => {
  const lamp = { name: "lamp", archived: true };

  assert.deepEqual(findProducts([lamp], "lamp"), []);
});
