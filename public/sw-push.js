self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

function safeUrl(value) {
  try {
    const url = new URL(typeof value === "string" ? value : "/", self.location.origin);
    return url.origin === self.location.origin ? url.href : `${self.location.origin}/`;
  } catch { return `${self.location.origin}/`; }
}

self.addEventListener("push", (event) => {
  let d = { title: "ArroyoBus", body: "", url: "/" };
  try { d = { ...d, ...event.data.json() }; } catch { if (event.data) d.body = event.data.text(); }
  event.waitUntil(
    self.registration.showNotification(d.title, {
      body: d.body,
      icon: "/apple-touch-icon.png",
      badge: "/favicon-96x96.png",
      tag: d.tag,
      data: { url: safeUrl(d.url) },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = safeUrl(event.notification.data && event.notification.data.url);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (list) => {
      const sameOrigin = list.filter((client) => new URL(client.url).origin === self.location.origin);
      const existing = sameOrigin.find((client) => client.url === url) || sameOrigin[0];
      if (existing && "focus" in existing) {
        try { if (existing.url !== url) await existing.navigate(url); return await existing.focus(); }
        catch { /* Open a new window if the previous one closed. */ }
      }
      return self.clients.openWindow(url);
    }),
  );
});
