import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { stopIdForSlug } from "@/data/stop-slugs";
import { trackPageView } from "@/lib/wrapped/track";

/** Contadores anónimos para ArroyoBus Wrapped (una vez por sesión y elemento). */
export default function WrappedTracker() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    if (!/^(www\.)?arroyobus\.(lovable\.app|net)$/.test(window.location.hostname)) return;
    const m = pathname.match(/^\/parada\/([^/]+)/);
    trackPageView(pathname, m?.[1] ? stopIdForSlug(m[1]) : undefined);
  }, [pathname]);
  return null;
}
