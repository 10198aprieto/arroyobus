import { expect, test } from "bun:test";
import { computeWrapped, percentages, randomLostBuses } from "../src/lib/wrapped/stats";

test("device percentages sum to 100", () => {
  const p = percentages({ mobile: 3466, desktop: 628, tablet: 3 });
  expect(Object.values(p).reduce((a, b) => a + b, 0)).toBe(100);
});
test("lost buses never exceed 200 nor go below 0", () => {
  expect(randomLostBuses(() => 0.99999999)).toBe(200);
  expect(randomLostBuses(() => 0)).toBe(0);
});
test("live counts add to the baseline and pick the top stop", () => {
  const s = computeWrapped([{ kind: "visit", key: "site", total: 2, last_day: null }, { kind: "stop", key: "46", total: 100, last_day: null }], "2026-12-10");
  expect(s.visits).toBe(4100);
  expect(s.topStop?.key).toBe("46");
  expect(s.topLine).toBeNull();
});
