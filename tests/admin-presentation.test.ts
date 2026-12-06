import { expect, test } from "bun:test";
import { alertNotificationsDue, alertStatus, normalizedSearch, validateAlertDates, validateAlertEnd } from "../src/lib/admin/presentation";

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

test("a future start is accepted and a past or invalid start is rejected", () => {
  expect(validateAlertDates("2026-12-06T20:00:00Z", "", now)).toBeNull();
  expect(validateAlertDates("", "", now)).toBeNull();
  expect(validateAlertDates("2026-12-05T18:59:00Z", "", now)).not.toBeNull();
  expect(validateAlertDates("invalid", "", now)).not.toBeNull();
});
test("the end must be strictly after the scheduled start", () => {
  const start = "2026-12-06T20:00:00Z";
  expect(validateAlertDates(start, "2026-12-06T19:00:00Z", now)).not.toBeNull();
  expect(validateAlertDates(start, start, now)).not.toBeNull();
  expect(validateAlertDates(start, "2026-12-06T21:00:00Z", now)).toBeNull();
});
test("scheduled notifications wait until the exact start and stop at the end", () => {
  const alert = { ...active, notifications_scheduled: true, starts_at: "2026-12-05T19:00:00Z", ends_at: "2026-12-05T20:00:00Z" };
  expect(alertNotificationsDue(alert, now - 1)).toBe(false);
  expect(alertNotificationsDue(alert, now)).toBe(true);
  expect(alertNotificationsDue(alert, Date.parse(alert.ends_at))).toBe(false);
  expect(alertNotificationsDue({ ...alert, active: false }, now)).toBe(false);
  expect(alertNotificationsDue({ ...alert, notifications_scheduled: false }, now)).toBe(false);
});