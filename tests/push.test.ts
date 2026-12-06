import { expect, test } from "bun:test";
import { arrivalIsDue, deliverArrivalOnce, normalizePreferences, requirePushSuccess } from "../src/lib/push/preferences";
import { buildFcmMessage, isStaleFcmToken, safeFcmPath } from "../src/lib/push/fcm";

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

test("Firebase tokens are removed only for stale-token responses", () => {
  expect(isStaleFcmToken(404, '{"error":{"status":"UNREGISTERED"}}')).toBe(true);
  expect(isStaleFcmToken(400, '{"error":{"status":"INVALID_ARGUMENT"}}')).toBe(true);
  expect(isStaleFcmToken(500, "UNREGISTERED")).toBe(false);
  expect(isStaleFcmToken(403, "PERMISSION_DENIED")).toBe(false);
});

test("Firebase notification destinations stay on ArroyoBus", () => {
  expect(safeFcmPath("/app?parada=46")).toBe("/app?parada=46");
  expect(safeFcmPath("https://other.example/phishing")).toBe("/");
  expect(safeFcmPath("//other.example/phishing")).toBe("/");
});

test("Firebase messages include native Android presentation and safe web data", () => {
  const payload = buildFcmMessage("device-token", {
    title: "Bus llegando",
    body: "Línea Roja · 5 min",
    url: "/app?parada=46",
    tag: "trip|46",
  });
  expect(payload.message.notification).toEqual({ title: "Bus llegando", body: "Línea Roja · 5 min" });
  expect(payload.message.android).toMatchObject({
    priority: "HIGH",
    notification: { channelId: "arroyobus-service", icon: "ic_stat_arroyobus", tag: "trip|46" },
  });
  expect(payload.message.data).toEqual({ title: "Bus llegando", body: "Línea Roja · 5 min", path: "/app?parada=46", tag: "trip|46" });
  expect(payload.message.webpush.headers.TTL).toBe("600");
});

test("Firebase native messages cannot carry an external destination", () => {
  const payload = buildFcmMessage("device-token", { title: "Aviso", body: "Servicio", url: "https://other.example/phishing" });
  expect(payload.message.data.path).toBe("/");
});
