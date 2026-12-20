import assert from "node:assert/strict";
import test from "node:test";
import { weekKey } from "../src/aggregate.js";

test("ISO weeks in a year starting on Friday run from 01 to 52", () => {
  assert.equal(weekKey(new Date("2027-01-01"), "UTC"), "2026-W53");
  assert.equal(weekKey(new Date("2027-01-04"), "UTC"), "2027-W01");
  assert.equal(weekKey(new Date("2027-12-31"), "UTC"), "2027-W52");
  assert.equal(weekKey(new Date("2028-01-02"), "UTC"), "2027-W52");
  assert.equal(weekKey(new Date("2028-01-03"), "UTC"), "2028-W01");
});

test("ISO weeks start on Monday in the requested timezone", () => {
  const instant = new Date("2027-01-03T23:30:00Z");
  assert.equal(weekKey(instant, "UTC"), "2026-W53");
  assert.equal(weekKey(instant, "Africa/Tunis"), "2027-W01");
});
