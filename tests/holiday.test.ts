import { expect, test } from "bun:test";
import { isHolidayVisible } from "../src/lib/holiday";

test("the festive greeting disappears on 10 January 2027 at midnight in Madrid", () => {
  expect(isHolidayVisible(Date.parse("2027-01-09T23:59:59+01:00"))).toBe(true);
  expect(isHolidayVisible(Date.parse("2027-01-10T00:00:00+01:00"))).toBe(false);
  expect(isHolidayVisible(Date.parse("2027-01-11T12:00:00+01:00"))).toBe(false);
});
