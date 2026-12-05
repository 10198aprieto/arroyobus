import { supabase } from "@/integrations/supabase/client";
import { sectionForPath } from "./stats";

/** Cuenta un evento anónimo como mucho una vez por sesión del navegador. */
export function isPublishedHost() {
  return typeof window !== "undefined" && /^(www\.)?arroyobus\.(lovable\.app|net)$/.test(window.location.hostname);
}

export function trackWrappedOnce(kind: "visit" | "device" | "section" | "stop" | "line", key: string) {
  if (!isPublishedHost()) return;
  const flag = `ab-wr:${kind}:${key}`;
  try {
    if (sessionStorage.getItem(flag)) return;
    sessionStorage.setItem(flag, "1");
  } catch { return; }
  void supabase.rpc("track_wrapped_event", { _kind: kind, _key: key }).then(({ error }) => {
    if (error) { try { sessionStorage.removeItem(flag); } catch { /* noop */ } }
  });
}

function deviceType(): string {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "tablet";
  if (/Mobi|Android|iPhone/i.test(ua)) return "mobile";
  return "desktop";
}

export function trackPageView(pathname: string, stopId?: string) {
  if (/^\/(admin|wrapped)/.test(pathname)) return;
  trackWrappedOnce("visit", "site");
  trackWrappedOnce("device", deviceType());
  const s = sectionForPath(pathname);
  if (s) trackWrappedOnce("section", s);
  if (stopId) trackWrappedOnce("stop", stopId);
}
