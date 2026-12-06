import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { pushErrorMessage, withPushTimeout } from "../src/lib/push/preferences";

const worker = readFileSync(new URL("../public/firebase-messaging-sw.js", import.meta.url), "utf8");

function workerContext() {
  const handlers: Record<string, (event: any) => void> = {};
  let opened = "";
  let pending: Promise<unknown> = Promise.resolve();
  let notification: Record<string, unknown> | undefined;
  let backgroundMessage: ((payload: any) => Promise<unknown>) | undefined;
  runInNewContext(worker, {
    URL,
    URLSearchParams,
    Object,
    importScripts: () => {},
    firebase: {
      initializeApp: () => {},
      messaging: () => ({ onBackgroundMessage: (handler: (payload: any) => Promise<unknown>) => { backgroundMessage = handler; } }),
    },
    self: {
      location: new URL("https://arroyobus.net/firebase-messaging-sw.js?projectId=arroyobus"),
      addEventListener: (type: string, handler: (event: any) => void) => { handlers[type] = handler; },
      clients: { matchAll: async () => [], openWindow: async (url: string) => { opened = url; } },
      registration: { showNotification: async (title: string, options: Record<string, unknown>) => { notification = { title, ...options }; } },
    },
  });
  return { handlers, backgroundMessage: backgroundMessage!, getOpened: () => opened, getNotification: () => notification, setPending: (promise: Promise<unknown>) => { pending = promise; }, getPending: () => pending };
}

test("Firebase background data messages show an ArroyoBus notification", async () => {
  const context = workerContext();
  await context.backgroundMessage({ data: { title: "Aviso", body: "Bus llegando", path: "/app?parada=46", tag: "trip-46" } });
  expect(context.getNotification()).toMatchObject({ title: "Aviso", body: "Bus llegando", tag: "trip-46", data: { url: "https://arroyobus.net/app?parada=46" } });
});

test("notification clicks cannot open another origin", async () => {
  const context = workerContext();
  const click = context.handlers["notificationclick"];
  if (!click) throw new Error("Missing notificationclick handler");
  click({ notification: { close() {}, data: { url: "https://other.example/phishing" } }, waitUntil: context.setPending });
  await context.getPending();
  expect(context.getOpened()).toBe("https://arroyobus.net/");
  click({ notification: { close() {}, data: { url: "/app?parada=46" } }, waitUntil: context.setPending });
  await context.getPending();
  expect(context.getOpened()).toBe("https://arroyobus.net/app?parada=46");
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
