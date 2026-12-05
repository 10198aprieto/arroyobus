import { expect, test } from "bun:test";
import { alertStatus, normalizedSearch, validateAlertEnd } from "../src/lib/admin/presentation";

const now = Date.parse("2026-12-05T19:00:00Z");
const active = { active: true, starts_at: "2026-12-05T18:00:00Z", ends_at: null };

test("a deactivated alert is ended even if its dates would otherwise be active", () => {
  expect(alertStatus({ ...active, active: false }, now)).toBe("ended");
});
test("an alert whose end has passed is not counted as active", () => {
  expect(alertStatus({ ...active, ends_at: "2026-12-05T19:00:00Z" }, now)).toBe("ended");
});
test("a future alert is scheduled, not active", () => {
  expect(alertStatus({ ...active, starts_at: "2026-12-05T20:00:00Z" }, now)).toBe("scheduled");
  expect(alertStatus(active, now)).toBe("active");
});
test("the editor accepts an omitted or future end but rejects a past end", () => {
  expect(validateAlertEnd("", now)).toBeNull();
  expect(validateAlertEnd("2026-12-05T20:00:00Z", now)).toBeNull();
  expect(validateAlertEnd("2026-12-05T18:00:00Z", now)).not.toBeNull();
  expect(validateAlertEnd("invalid date", now)).not.toBeNull();
});
test("stop and alert searches match names without accents", () => {
  expect(normalizedSearch("  BÚHO  ")).toBe(normalizedSearch("buho"));
  expect(normalizedSearch("Avenida de Castilla").includes(normalizedSearch("castilla"))).toBe(true);
});