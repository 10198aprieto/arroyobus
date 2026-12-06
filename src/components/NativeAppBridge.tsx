import { useEffect } from "react";
import { isAndroidApp, nativePushEnabled } from "@/lib/push/native";
import { normalizePreferences, PUSH_PREFERENCES_KEY } from "@/lib/push/preferences";
import { safeFcmPath } from "@/lib/push/fcm";
import { saveFcmSubscription } from "@/lib/push/push.functions";

function notificationPath(data: unknown): string {
  if (!data || typeof data !== "object") return "/";
  return safeFcmPath((data as Record<string, unknown>).path as string | undefined);
}

export default function NativeAppBridge() {
  useEffect(() => {
    if (!isAndroidApp()) return;
    let disposed = false;
    const cleanups: Array<() => void> = [];

    const setup = async () => {
      const [{ App }, { Browser }, { PushNotifications }, { LocalNotifications }] = await Promise.all([
        import("@capacitor/app"),
        import("@capacitor/browser"),
        import("@capacitor/push-notifications"),
        import("@capacitor/local-notifications"),
      ]);
      if (disposed) return;

      const onExternalLinks = (event: MouseEvent) => {
        const anchor = (event.target as Element | null)?.closest("a[href]");
        if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const url = new URL(anchor.getAttribute("href") || "", window.location.href);
        if (!["http:", "https:"].includes(url.protocol)) return;
        if (url.origin === window.location.origin && anchor.getAttribute("target") !== "_blank") return;
        event.preventDefault();
        void Browser.open({ url: url.href });
      };
      document.addEventListener("click", onExternalLinks, true);
      cleanups.push(() => document.removeEventListener("click", onExternalLinks, true));

      const handles = await Promise.all([
        App.addListener("backButton", ({ canGoBack }) => {
          if (canGoBack) window.history.back();
          else void App.exitApp();
        }),
        App.addListener("appUrlOpen", ({ url }) => {
          try {
            const destination = new URL(url);
            if (destination.origin === "https://arroyobus.net") {
              window.location.assign(`${destination.pathname}${destination.search}${destination.hash}`);
            }
          } catch {
            // Ignore malformed external deep links.
          }
        }),
        PushNotifications.addListener("registration", async ({ value }) => {
          if (!value || !nativePushEnabled()) return;
          let preferences = normalizePreferences(null);
          try { preferences = normalizePreferences(JSON.parse(localStorage.getItem(PUSH_PREFERENCES_KEY) || "null")); } catch { /* Use defaults. */ }
          try {
            await saveFcmSubscription({ data: { token: value, ...preferences } });
          } catch {
            console.error("No se ha podido actualizar el registro de notificaciones Android");
          }
        }),
        PushNotifications.addListener("pushNotificationReceived", async ({ title, body, data, id }) => {
          await LocalNotifications.schedule({ notifications: [{
            id: typeof id === "number" ? id : Math.floor(Date.now() / 1000) % 2000000000,
            title: title || "ArroyoBus",
            body: body || "",
            channelId: "arroyobus-service",
            smallIcon: "ic_stat_arroyobus",
            extra: { path: notificationPath(data) },
          }] });
        }),
        PushNotifications.addListener("pushNotificationActionPerformed", ({ notification }) => {
          window.location.assign(notificationPath(notification.data));
        }),
        LocalNotifications.addListener("localNotificationActionPerformed", ({ notification }) => {
          window.location.assign(notificationPath(notification.extra));
        }),
      ]);
      if (disposed) {
        await Promise.all(handles.map((handle) => handle.remove()));
        return;
      }
      cleanups.push(() => { for (const handle of handles) void handle.remove(); });
    };

    void setup().catch((reason: unknown) => {
      console.error("No se ha podido iniciar la integración Android", reason);
    });
    return () => {
      disposed = true;
      for (const cleanup of cleanups) cleanup();
    };
  }, []);

  return null;
}
