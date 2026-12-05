import { expect, test } from "bun:test";
import { arrivalIsDue, deliverArrivalOnce, normalizePreferences, requirePushSuccess } from "../src/lib/push/preferences";

test("initial notification stops migrate favorites but later explicit empty stops stay empty", () => {
  expect(normalizePreferences(null, ["46"]).stopIds).toEqual(["46"]);
  expect(normalizePreferences({ stopIds: [] }, ["46"]).stopIds).toEqual([]);
});

test("notification preferences preserve disabled alerts and arrivals", () => {
  expect(normalizePreferences({ alerts: false, arrivals: false, stopIds: ["46"] })).toEqual({ alerts: false, arrivals: false, stopIds: ["46"] });
});

test("notification stop IDs are distinct and limited to the existing server limit of 20", () => {
  expect(normalizePreferences({ stopIds: ["46", "46", "", 2] }).stopIds).toEqual(["46"]);
  expect(normalizePreferences({ stopIds: Array.from({ length: 25 }, (_, i) => String(i)) }).stopIds).toHaveLength(20);
});

test("failed saves cannot be reported as successful activation", () => {
  expect(() => requirePushSuccess({ ok: false, error: "Database unavailable" })).toThrow();
  expect(() => requirePushSuccess({ ok: true })).not.toThrow();
});

test("arrival alerts use the real five-minute window rather than rounded minutes", () => {
  expect(arrivalIsDue({ estimatedArrival: 1300 }, 1000, 5)).toBe(true);
  expect(arrivalIsDue({ estimatedArrival: 1301 }, 1000, 5)).toBe(false);
  expect(arrivalIsDue({ estimatedArrival: 999 }, 1000, 5)).toBe(false);
});

test("estimated arrivals do not generate realtime push alerts", () => {
  expect(arrivalIsDue({ estimatedArrival: 1100, isEstimated: true }, 1000, 5)).toBe(false);
});

test("a failed push is retried and a successful delivery is not repeated", async () => {
  const notified: Record<string, number> = {};
  let calls = 0;
  const send = async () => { calls++; return calls > 1; };
  expect(await deliverArrivalOnce(notified, "trip|46", 1000, send)).toBe(false);
  expect(notified["trip|46"]).toBeUndefined();
  expect(await deliverArrivalOnce(notified, "trip|46", 1001, send)).toBe(true);
  expect(notified["trip|46"]).toBe(1001);
  expect(await deliverArrivalOnce(notified, "trip|46", 1002, send)).toBe(false);
  expect(calls).toBe(2);
});