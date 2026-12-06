import { Capacitor } from "@capacitor/core";
import type { FirebasePushResult } from "./firebase";

export const NATIVE_PUSH_ENABLED_KEY = "arroyobus.push.native.enabled";

export function isAndroidApp(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

export function nativePushEnabled(): boolean {
  try {
    return localStorage.getItem(NATIVE_PUSH_ENABLED_KEY) === "true";
  } catch {
    return false;
  }
}

export function setNativePushEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(NATIVE_PUSH_ENABLED_KEY, String(enabled));
  } catch {
    // Server synchronization remains authoritative when storage is unavailable.
  }
}

export type NativePushPermission = "prompt" | "prompt-with-rationale" | "granted" | "denied";

export async function nativePushPermission(): Promise<NativePushPermission> {
  if (!isAndroidApp()) return "prompt";
  const { PushNotifications } = await import("@capacitor/push-notifications");
  return (await PushNotifications.checkPermissions()).receive;
}

export async function getNativePushToken(requestPermission = false): Promise<FirebasePushResult> {
  if (!isAndroidApp()) return { status: "unsupported" };
  const { PushNotifications } = await import("@capacitor/push-notifications");
  let permission = (await PushNotifications.checkPermissions()).receive;
  if (requestPermission && permission !== "granted" && permission !== "denied") {
    permission = (await PushNotifications.requestPermissions()).receive;
  }
  if (permission === "denied") return { status: "denied" };
  if (permission !== "granted") return { status: "off" };

  await PushNotifications.createChannel({
    id: "arroyobus-service",
    name: "Avisos y llegadas de ArroyoBus",
    description: "Avisos del servicio y llegadas de autobuses a tus paradas vigiladas.",
    importance: 4,
    visibility: 1,
    vibration: true,
  });

  return new Promise<FirebasePushResult>((resolve, reject) => {
    let settled = false;
    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      void registration.then((handle) => handle.remove());
      void registrationError.then((handle) => handle.remove());
      reject(new Error("Firebase no ha respondido al registrar este dispositivo."));
    }, 15000);
    const finish = (result: FirebasePushResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      void registration.then((handle) => handle.remove());
      void registrationError.then((handle) => handle.remove());
      resolve(result);
    };
    const registration = PushNotifications.addListener("registration", ({ value }) => {
      finish(value ? { status: "registered", token: value } : { status: "off" });
    });
    const registrationError = PushNotifications.addListener("registrationError", ({ error }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      void registration.then((handle) => handle.remove());
      void registrationError.then((handle) => handle.remove());
      reject(new Error(error || "No se ha podido registrar el dispositivo en Firebase."));
    });
    void PushNotifications.register().catch((reason: unknown) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      void registration.then((handle) => handle.remove());
      void registrationError.then((handle) => handle.remove());
      reject(reason instanceof Error ? reason : new Error("No se ha podido registrar el dispositivo."));
    });
  });
}

export async function showNativeTestNotification(): Promise<void> {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  await LocalNotifications.createChannel({
    id: "arroyobus-local",
    name: "Pruebas de ArroyoBus",
    description: "Comprobaciones locales de notificaciones.",
    importance: 4,
    visibility: 1,
  });
  await LocalNotifications.schedule({
    notifications: [{
      id: Math.floor(Date.now() / 1000) % 2000000000,
      title: "🚌 ArroyoBus · prueba",
      body: "Así verás los avisos de Firebase en este dispositivo.",
      channelId: "arroyobus-local",
      smallIcon: "ic_stat_arroyobus",
      extra: { path: "/" },
    }],
  });
}
