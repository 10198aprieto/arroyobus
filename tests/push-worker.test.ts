import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { pushErrorMessage, withPushTimeout } from "../src/lib/push/preferences";

const worker = readFileSync(new URL("../public/sw-push.js", import.meta.url), "utf8");

test("notification clicks cannot open another origin", async () => {
  const handlers: Record<string, (event: any) => void> = {};
  let opened = "";
  let pending: Promise<unknown> = Promise.resolve();
  runInNewContext(worker, {
    URL,
    self: {
      location: { origin: "https://arroyobus.net" },
      addEventListener: (type: string, handler: (event: any) => void) => { handlers[type] = handler; },
      clients: { matchAll: async () => [], openWindow: async (url: string) => { opened = url; } },
    },
  });
  const click = handlers["notificationclick"];
  if (!click) throw new Error("Missing notificationclick handler");
  click({ notification: { close() {}, data: { url: "https://other.example/phishing" } }, waitUntil: (promise: Promise<unknown>) => { pending = promise; } });
  await pending;
  expect(opened).toBe("https://arroyobus.net/");
  click({ notification: { close() {}, data: { url: "/app?parada=46" } }, waitUntil: (promise: Promise<unknown>) => { pending = promise; } });
  await pending;
  expect(opened).toBe("https://arroyobus.net/app?parada=46");
});

test("browser errors produce an actionable Spanish message rather than raw technical errors", () => {
  expect(pushErrorMessage(new Error("Registration failed - permission denied"))).toBe("No hemos podido completar la operación. Comprueba la conexión y vuelve a intentarlo.");
  const error = new Error("Permission denied");
  error.name = "NotAllowedError";
  expect(pushErrorMessage(error)).toBe("El navegador no ha permitido activar las notificaciones. Revisa los permisos de ArroyoBus y vuelve a intentarlo.");
});

test("a stalled push operation times out instead of leaving activation permanently busy", async () => {
  await expect(withPushTimeout(new Promise<void>(() => {}), 5)).rejects.toThrow("La conexión está tardando demasiado.");
  expect(await withPushTimeout(Promise.resolve("saved"), 5)).toBe("saved");
});
