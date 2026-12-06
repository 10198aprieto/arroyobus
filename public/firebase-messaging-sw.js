importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

firebase.initializeApp(Object.fromEntries(new URL(self.location).searchParams));
const messaging = firebase.messaging();

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

function safeUrl(value) {
  try {
    const url = new URL(typeof value === "string" ? value : "/", self.location.origin);
    return url.origin === self.location.origin ? url.href : `${self.location.origin}/`;
  } catch {
    return `${self.location.origin}/`;
  }
}

messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  return self.registration.showNotification(data.title || "ArroyoBus", {
    body: data.body || "",
    icon: "/apple-touch-icon.png",
    badge: "/favicon-96x96.png",
    tag: data.tag || undefined,
    data: { url: safeUrl(data.path) },
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = safeUrl(event.notification.data && event.notification.data.url);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (list) => {
      const sameOrigin = list.filter((client) => new URL(client.url).origin === self.location.origin);
      const existing = sameOrigin.find((client) => client.url === url) || sameOrigin[0];
      if (existing && "focus" in existing) {
        try {
          if (existing.url !== url) await existing.navigate(url);
          return await existing.focus();
        } catch {
          // Open a new window if the previous one closed.
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
