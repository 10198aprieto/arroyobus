import { arrivalIsDue, deliverArrivalOnce } from "./preferences";
import { isStaleFcmToken, safeFcmPath } from "./fcm";
import { alertNotificationsDue } from "@/lib/admin/presentation";

export interface PushNote { title: string; body: string; url?: string; tag?: string }

interface SubRow {
  id: string; token: string;
  stop_ids: string[]; notify_alerts: boolean; notify_arrivals: boolean;
  arrival_minutes: number; notified: Record<string, number>;
}

const GATEWAY_URL = "https://connector-gateway.lovable.dev/firebase_messaging";

async function admin() {
  return (await import("@/lib/admin/supabase-admin.server")).supabaseAdmin as any;
}

async function pushOne(sb: any, s: SubRow, note: PushNote): Promise<boolean> {
  const projectKey = (process.env["LOVABLE_API_KEY"] || "").trim();
  const connectionKey = (process.env["FIREBASE_MESSAGING_API_KEY"] || "").trim();
  if (!projectKey || !connectionKey) {
    console.error("[push] Firebase Messaging is not configured");
    return false;
  }

  try {
    const res = await fetch(`${GATEWAY_URL}/v1/projects/_/messages:send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${projectKey}`,
        "X-Connection-Api-Key": connectionKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: {
          token: s.token,
          // Data-only messages are displayed by firebase-messaging-sw.js, including a safe same-origin destination.
          data: {
            title: note.title,
            body: note.body,
            path: safeFcmPath(note.url),
            tag: note.tag || "",
          },
          webpush: { headers: { TTL: "600", Urgency: "high" } },
        },
      }),
      signal: AbortSignal.timeout(10000),
    });
    const responseBody = await res.text();
    if (isStaleFcmToken(res.status, responseBody)) {
      await sb.from("fcm_subscriptions").delete().eq("id", s.id);
      return false;
    }
    if (!res.ok) {
      console.error(`[push] Firebase send failed [${res.status}]: ${responseBody}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[push] Firebase error", (e as Error).message);
    return false;
  }
}

/** Envía a todos los dispositivos que aceptan avisos. Nunca lanza. */
export async function broadcastPush(note: PushNote): Promise<{ sent: number }> {
  try {
    const sb = await admin();
    const { data, error } = await sb.from("fcm_subscriptions").select("*").eq("notify_alerts", true).limit(5000);
    if (error) throw error;
    const rows = (data || []) as SubRow[];
    let sent = 0;
    for (let i = 0; i < rows.length; i += 25) {
      const results = await Promise.all(rows.slice(i, i + 25).map((s) => pushOne(sb, s, note)));
      sent += results.filter(Boolean).length;
    }
    return { sent };
  } catch (e) {
    console.error("[push] Firebase broadcast", (e as Error).message);
    return { sent: 0 };
  }
}

/** Avisa cuando un bus está a pocos minutos de una parada vigilada. */
async function runArrivalPush(): Promise<{ sent: number }> {
  try {
    const sb = await admin();
    const { data, error } = await sb.from("fcm_subscriptions").select("*").eq("notify_arrivals", true).neq("stop_ids", "{}").limit(2000);
    if (error) throw error;
    const rows = (data || []) as SubRow[];
    if (!rows.length) return { sent: 0 };
    const { fetchAllArrivals } = await import("@/lib/gtfsrt/fetch-arrivals");
    const arrivals = await fetchAllArrivals();
    const now = Math.floor(Date.now() / 1000);
    let sent = 0;
    for (const s of rows) {
      const notified: Record<string, number> = { ...(s.notified || {}) };
      for (const key of Object.keys(notified)) {
        const timestamp = notified[key];
        if (!key.startsWith("service-alert|") && timestamp !== undefined && timestamp < now - 7200) delete notified[key];
      }
      let changed = false;
      for (const arrival of arrivals) {
        if (!s.stop_ids.includes(String(arrival.stopId))) continue;
        if (!arrivalIsDue(arrival, now, s.arrival_minutes || 5)) continue;
        const minutes = Math.ceil((arrival.estimatedArrival - now) / 60);
        const key = `${arrival.tripId}|${arrival.stopId}`;
        const delivered = await deliverArrivalOnce(notified, key, now, () => pushOne(sb, s, {
          title: `🚍 ${arrival.routeName || arrival.routeId} llega en ${minutes <= 0 ? "menos de 1" : minutes} min`,
          body: `${arrival.stopName}${arrival.tripHeadsign ? ` · hacia ${arrival.tripHeadsign}` : ""}`,
          url: `/app?parada=${encodeURIComponent(arrival.stopId)}`,
          tag: key,
        }));
        if (delivered) { sent++; changed = true; }
      }
      if (changed) await sb.from("fcm_subscriptions").update({ notified }).eq("id", s.id);
    }
    return { sent };
  } catch (e) {
    console.error("[push] Firebase arrival tick", (e as Error).message);
    return { sent: 0 };
  }
}

/** Uses the existing tick, after arrival writes, so both preserve the device's delivery log. */
export async function runArrivalPushTick(): Promise<{ sent: number }> {
  const arrivals = await runArrivalPush();
  let sent = arrivals.sent;
  try {
    const sb = await admin();
    const { listActiveServiceAlerts } = await import("@/lib/telegram/db.server");
    const alerts = (await listActiveServiceAlerts()).filter((alert) => alertNotificationsDue(alert, Date.now()));
    if (!alerts.length) return { sent };
    const { data, error } = await sb.from("fcm_subscriptions").select("*").eq("notify_alerts", true).limit(5000);
    if (error) throw error;
    for (const s of (data || []) as SubRow[]) {
      const notified: Record<string, number> = { ...(s.notified || {}) };
      for (const alert of alerts) {
        if (!alertNotificationsDue(alert, Date.now())) continue;
        const delivered = await deliverArrivalOnce(notified, `service-alert|${alert.id}`, Math.floor(Date.now() / 1000), () => pushOne(sb, s, {
          title: `⚠️ ${alert.header}`,
          body: alert.description || "Nuevo aviso de servicio",
          url: "/avisos",
          tag: `alert-${alert.id}`,
        }));
        if (delivered) {
          sent++;
          const { error: updateError } = await sb.from("fcm_subscriptions").update({ notified }).eq("id", s.id);
          if (updateError) throw updateError;
        }
      }
    }
  } catch (e) {
    console.error("[push] Firebase scheduled alerts tick", (e as Error).message);
  }
  return { sent };
}
