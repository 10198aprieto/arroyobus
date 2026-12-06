export type FirebasePushResult =
  | { status: "registered"; token: string }
  | { status: "not-configured" | "unsupported" | "open-in-new-tab" | "denied" | "off" };

function config() {
  const appId = import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_APP_ID as string | undefined;
  return {
    apiKey: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_WEB_API_KEY as string | undefined,
    projectId: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_PROJECT_ID as string | undefined,
    appId,
    vapidKey: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_VAPID_KEY as string | undefined,
    messagingSenderId: appId?.split(":")[1] ?? "",
  };
}

export function firebaseWebPushConfigured() {
  const value = config();
  return Boolean(value.apiKey && value.projectId && value.appId && value.vapidKey && value.messagingSenderId);
}

export async function firebaseWorkerRegistration() {
  if (!firebaseWebPushConfigured()) throw new Error("No se ha completado la configuración web de Firebase.");
  const value = config();
  const query = new URLSearchParams({
    apiKey: value.apiKey!,
    projectId: value.projectId!,
    appId: value.appId!,
    messagingSenderId: value.messagingSenderId,
  }).toString();
  return navigator.serviceWorker.register(`/firebase-messaging-sw.js?${query}`);
}

export async function getFirebasePushToken(requestPermission = false): Promise<FirebasePushResult> {
  if (!firebaseWebPushConfigured()) return { status: "not-configured" };
  if (window.top !== window.self) return { status: "open-in-new-tab" };
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return { status: "unsupported" };

  // Start the permission request before any await so Safari keeps the user gesture.
  const permissionPromise = Notification.permission === "granted"
    ? Promise.resolve("granted" as NotificationPermission)
    : requestPermission
      ? Notification.requestPermission()
      : Promise.resolve(Notification.permission);

  const { isSupported, getMessaging, getToken } = await import("firebase/messaging");
  if (!(await isSupported())) return { status: "unsupported" };
  const permission = await permissionPromise;
  if (permission !== "granted") return { status: permission === "denied" ? "denied" : "off" };

  const value = config();
  const { initializeApp, getApp, getApps } = await import("firebase/app");
  const app = getApps().length ? getApp() : initializeApp({
    apiKey: value.apiKey,
    projectId: value.projectId,
    appId: value.appId,
    messagingSenderId: value.messagingSenderId,
  });
  const serviceWorkerRegistration = await firebaseWorkerRegistration();
  const token = await getToken(getMessaging(app), {
    vapidKey: value.vapidKey,
    serviceWorkerRegistration,
  });
  return token ? { status: "registered", token } : { status: "off" };
}

export async function deleteFirebasePushToken() {
  if (!firebaseWebPushConfigured()) return;
  const value = config();
  const { initializeApp, getApp, getApps } = await import("firebase/app");
  const { getMessaging, deleteToken } = await import("firebase/messaging");
  const app = getApps().length ? getApp() : initializeApp({
    apiKey: value.apiKey,
    projectId: value.projectId,
    appId: value.appId,
    messagingSenderId: value.messagingSenderId,
  });
  await deleteToken(getMessaging(app));
}
